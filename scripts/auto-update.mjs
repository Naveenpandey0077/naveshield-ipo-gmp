/**
 * NaveShield — daily IPO auto-update (runs in GitHub Actions)
 * ---------------------------------------------------------------------------
 *  12:05 AM IST  → date-only run: siteDate = today (IST). No data fetch.
 *                  The site then re-sorts itself: an IPO that closed yesterday
 *                  moves Today → Past, one opening today moves Upcoming → Today,
 *                  and anything older than 60 days is removed.
 *  10:00 AM IST  → full run: reads the free public investorgain.com live IPO GMP
 *                  report (no API key, no quota, no cost) for open, upcoming and
 *                  recently closed/listed IPOs with today's GMP, and merges them
 *                  into src/data/ipos.json.
 *
 *  Safety rules:
 *   • Data is MERGED, never replaced: a failed or empty fetch changes nothing.
 *   • A known value is never overwritten with null/unknown.
 *   • Bad rows (wrong date format, price ≤ 0, absurd GMP) are rejected.
 *   • After listing, the source's last GMP is kept as the final GMP.
 *
 *  Local test with a saved page: MOCK_SOURCE_FILE=page.html node scripts/auto-update.mjs
 *  Force a date (testing):     TODAY=2026-12-22 node scripts/auto-update.mjs
 * ---------------------------------------------------------------------------
 */
import fs from 'node:fs';
import path from 'node:path';

const DATA_FILE = path.resolve('src/data/ipos.json');
const KEEP_DAYS = 60;
const DATE_ONLY_CRON = '35 18 * * *';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------------------------------------------------------------------------
// Dates (IST)
// ---------------------------------------------------------------------------
function istToday() {
  if (process.env.TODAY && DATE_RE.test(process.env.TODAY)) return process.env.TODAY;
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}
function istNowStamp() {
  const s = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).format(new Date());
  return `${s.replace(' ', 'T')}+05:30`;
}
function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const isDate = (v) => typeof v === 'string' && DATE_RE.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

// ---------------------------------------------------------------------------
// Names → stable ids
// ---------------------------------------------------------------------------
function slug(name) {
  return String(name)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\b(ipo|limited|ltd|pvt|private|the|sme|nse|bse|invit)\b\.?/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
function cleanName(name) {
  let n = String(name).replace(/\s+/g, ' ').trim().replace(/\b(Limited|Ltd\.?)\b/gi, '').replace(/\s+/g, ' ').trim();
  if (!/\bIPO$/i.test(n) && !/\bInvIT$/i.test(n)) n = `${n} IPO`;
  return n;
}
/** "gujarat-victory-forging" and "gujarat-victory-forgings" → same IPO */
function sameIpo(a, b) {
  if (a === b) return true;
  const strip = (s) => s.replace(/s(?=-|$)/g, '');
  return strip(a) === strip(b);
}

// ---------------------------------------------------------------------------
// Validation of one row
// ---------------------------------------------------------------------------
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v.replace(/[₹,\s]/g, ''))) ? Number(v.replace(/[₹,\s]/g, '')) : null);

function normaliseRow(r) {
  if (!r || typeof r.name !== 'string' || r.name.trim().length < 3) return null;
  const price = num(r.price);
  const lotSize = num(r.lotSize);
  const gmp = num(r.gmp);
  const listingPrice = num(r.listingPrice);
  const row = {
    id: slug(r.name),
    name: cleanName(r.name),
    category: r.category === 'SME' ? 'SME' : 'Mainboard',
    price: price && price > 0 ? price : null,
    lotSize: lotSize && lotSize > 0 && Number.isInteger(lotSize) ? lotSize : null,
    gmp: gmp,
    openDate: isDate(r.openDate) ? r.openDate : null,
    closeDate: isDate(r.closeDate) ? r.closeDate : null,
    listingDate: isDate(r.listingDate) ? r.listingDate : null,
    listingPrice: listingPrice && listingPrice > 0 ? listingPrice : null,
  };
  if (!row.id) return null;
  if (row.openDate && row.closeDate && row.openDate > row.closeDate) return null;
  if (row.closeDate && row.listingDate && row.listingDate < row.closeDate) row.listingDate = null;
  // GMP sanity: must be a number, and not more than 3x the price in either direction
  if (row.gmp !== null && row.price && Math.abs(row.gmp) > row.price * 3) row.gmp = null;
  if (row.gmp !== null && !row.price && Math.abs(row.gmp) > 5000) row.gmp = null;
  // listing price sanity: within 0.1x – 10x of issue price
  if (row.listingPrice && row.price && (row.listingPrice < row.price * 0.1 || row.listingPrice > row.price * 10)) row.listingPrice = null;
  // must carry at least one date, otherwise we cannot place it on any page
  if (!row.openDate && !row.closeDate && !row.listingDate) return null;
  return row;
}

// ---------------------------------------------------------------------------
// Free data source: investorgain.com live IPO GMP report (no API key, no quota)
// ---------------------------------------------------------------------------
// The page is a Next.js app. Its table rows are inside the page's
// self.__next_f.push([1,"..."]) script chunks as "reportTableData":[{...}].
// Each row has: ~ipo_name, ~ipo_category1 (IPO/SME), Price (₹), Lot,
// ~Srt_Open / ~Srt_Close / ~Str_Listing (YYYY-MM-DD), ~gmp_percent_calc
// (current GMP as % of price), and for listed IPOs "L@<price>" inside Name.
const SOURCE_URL = 'https://www.investorgain.com/report/live-ipo-gmp/331/';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

async function fetchSourceHtml() {
  if (process.env.MOCK_SOURCE_FILE) return fs.readFileSync(process.env.MOCK_SOURCE_FILE, 'utf8');
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(SOURCE_URL, {
        redirect: 'follow',
        headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'en-IN,en;q=0.9' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      lastErr = err;
      console.warn(`Source fetch attempt ${attempt} failed: ${err.message}`);
      await new Promise((r) => setTimeout(r, 5000 * attempt));
    }
  }
  throw new Error(`investorgain fetch failed: ${lastErr?.message}`);
}

function extractTableRows(html) {
  const chunks = [...html.matchAll(/self\.__next_f\.push\(\[1,"((?:\\.|[^"\\])*)"\]\)/g)].map((m) => JSON.parse(`"${m[1]}"`));
  const text = chunks.join('');
  const key = text.indexOf('"reportTableData":');
  if (key < 0) throw new Error('reportTableData not found (page layout changed?)');
  const start = text.indexOf('[', key);
  // Find the matching closing bracket, respecting strings.
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === '[') depth++;
    else if (c === ']' && --depth === 0) { end = i; break; }
  }
  if (end < 0) throw new Error('reportTableData array not closed');
  const rows = JSON.parse(text.slice(start, end + 1));
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('reportTableData is empty');
  return rows;
}

/** One investorgain row → the same shape normaliseRow() expects. */
function mapSourceRow(r) {
  const name = String(r['~ipo_name'] || '').trim();
  const price = num(r['Price (₹)']);
  const pct = num(r['~gmp_percent_calc']);
  const gmp = price && pct !== null ? Math.round((price * pct) / 100) : null;
  const status = String(r['~ipo_status1'] || ''); // U = upcoming, O = open, C = closed, LP/LN = listed
  const listed = status.startsWith('L');
  const lm = String(r.Name || '').match(/L@\s*([\d,.]+)/);
  return {
    name,
    category: r['~ipo_category1'] === 'SME' ? 'SME' : 'Mainboard',
    price,
    lotSize: num(r.Lot),
    gmp,
    openDate: r['~Srt_Open'] || null,
    closeDate: r['~Srt_Close'] || null,
    listingDate: r['~Str_Listing'] || null,
    listingPrice: listed && lm ? num(lm[1]) : null,
  };
}

async function fetchIpos() {
  const html = await fetchSourceHtml();
  return extractTableRows(html).map(mapSourceRow);
}

// ---------------------------------------------------------------------------
// Merge
// ---------------------------------------------------------------------------
function merge(existing, incoming) {
  const out = existing.map((r) => ({ ...r }));
  let added = 0;
  let updated = 0;
  for (const row of incoming) {
    const cur = out.find((r) => sameIpo(r.id, row.id));
    if (!cur) {
      out.push(row);
      added++;
      continue;
    }
    let changed = false;
    for (const k of ['category', 'price', 'lotSize', 'openDate', 'closeDate', 'listingDate', 'listingPrice']) {
      if (row[k] !== null && row[k] !== undefined && row[k] !== cur[k]) {
        cur[k] = row[k];
        changed = true;
      }
    }
    if (row.gmp !== null && row.gmp !== cur.gmp) {
      cur.gmp = row.gmp;
      changed = true;
    }
    if (changed) updated++;
  }
  return { list: out, added, updated };
}

function prune(list, today) {
  const cutoff = addDays(today, -KEEP_DAYS);
  return list.filter((r) => {
    const ref = r.listingDate || r.closeDate || r.openDate;
    return ref && ref >= cutoff;
  });
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function run() {
  const today = istToday();
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  let ipos = Array.isArray(data.ipos) ? data.ipos : [];
  const dateOnly = process.env.GITHUB_EVENT_SCHEDULE === DATE_ONLY_CRON;

  if (dateOnly) {
    console.log(`Date-only run for ${today}: pages re-sort by date, no data fetch.`);
  } else {
    try {
      const raw = await fetchIpos();
      const rows = raw.map(normaliseRow).filter(Boolean);
      console.log(`Source returned ${raw.length} rows, ${rows.length} valid.`);
      if (rows.length > 0) {
        const { list, added, updated } = merge(ipos, rows);
        ipos = list;
        data.lastFetched = istNowStamp();
        console.log(`Merged: ${added} new, ${updated} updated.`);
      } else {
        console.log('::error::Source gave no valid rows → keeping existing data unchanged.');
      }
    } catch (err) {
      console.log(`::error::IPO data fetch failed, keeping existing data: ${err.message}`);
    }
  }

  const before = ipos.length;
  ipos = prune(ipos, today);
  if (before !== ipos.length) console.log(`Removed ${before - ipos.length} IPOs older than ${KEEP_DAYS} days.`);

  data.siteDate = today;
  data.ipos = ipos.sort((a, b) => (b.closeDate || b.listingDate || '').localeCompare(a.closeDate || a.listingDate || ''));
  fs.writeFileSync(DATA_FILE, `${JSON.stringify(data, null, 2)}\n`, 'utf8');

  const open = ipos.filter((r) => r.openDate && r.closeDate && r.openDate <= today && today <= r.closeDate).length;
  const upcoming = ipos.filter((r) => r.openDate && r.openDate > today).length;
  console.log(`Done for ${today}: ${open} open, ${upcoming} upcoming, ${ipos.length - open - upcoming} past.`);
}

run().catch((err) => {
  console.error('Auto-update failed:', err);
  process.exit(1);
});
