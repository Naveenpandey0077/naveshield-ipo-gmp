/**
 * NaveShield — daily IPO auto-update (runs in GitHub Actions)
 * ---------------------------------------------------------------------------
 *  12:05 AM IST  → date-only run: siteDate = today (IST). No AI call.
 *                  The site then re-sorts itself: an IPO that closed yesterday
 *                  moves Today → Past, one opening today moves Upcoming → Today,
 *                  and anything older than 60 days is removed.
 *  10:00 AM IST  → full run: Gemini + Google Search finds open, upcoming and
 *                  recently closed/listed IPOs with today's GMP, and merges them
 *                  into src/data/ipos.json.
 *
 *  Safety rules:
 *   • Data is MERGED, never replaced: a failed or empty AI answer changes nothing.
 *   • A known value is never overwritten with null/unknown.
 *   • Bad rows (wrong date format, price ≤ 0, absurd GMP) are rejected.
 *   • GMP freezes once an IPO has listed (it becomes the final GMP).
 *
 *  Local test without Gemini:  MOCK_AI_FILE=path/to/answer.json node scripts/auto-update.mjs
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
// Validation of one AI row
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
// Gemini + Google Search
// ---------------------------------------------------------------------------
function buildPrompt(today, pendingListing) {
  return `Today's date in India (IST) is ${today}.
Use Google Search to find Indian IPOs (NSE/BSE Mainboard and SME, including InvITs/REITs) in these 3 groups:
  A) OPEN today: open date <= ${today} <= close date.
  B) UPCOMING: open date announced and after ${today} (up to ${addDays(today, 15)}).
  C) RECENTLY CLOSED: close date between ${addDays(today, -15)} and ${addDays(today, -1)}, with listing date and actual listing price if already listed.
${pendingListing.length ? `Also report listing date and listing price for these IPOs if they have listed: ${pendingListing.join(', ')}.` : ''}

For each IPO give the latest grey market premium (GMP) per share in INR as of ${today} from Indian IPO GMP websites. If no GMP is reported, use null. Never guess a value: use null for anything you could not find.

Return ONLY raw JSON (no markdown, no explanation) exactly like:
{"ipos":[{"name":"Company Name","category":"Mainboard","price":100,"lotSize":150,"gmp":25,"openDate":"YYYY-MM-DD","closeDate":"YYYY-MM-DD","listingDate":"YYYY-MM-DD","listingPrice":null}]}

Rules: "category" is "Mainboard" or "SME". "price" = upper end of price band. Numbers are plain numbers (no ₹, no commas) or null. Dates are YYYY-MM-DD or null.`;
}

function extractJson(text) {
  const cleaned = text.replace(/```(?:json)?/gi, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('No JSON object in AI answer');
  return JSON.parse(cleaned.slice(start, end + 1));
}

// Google retires Gemini model names over time. On a 404 we try the next one.
// (20 Dec 2026: gemini-2.5-flash started returning 404 "no longer available to new users".)
// const MODELS = [process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'].filter(Boolean);
const MODELS = [process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash'].filter(Boolean);
async function callModel(model, apiKey, prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: { temperature: 0.1 },
    }),
  });
  if (!res.ok) {
    const err = new Error(`Gemini ${model} HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  const text = (data?.candidates?.[0]?.content?.parts ?? []).map((p) => p.text || '').join('').trim();
  if (!text) throw new Error(`Empty answer from ${model}`);
  return extractJson(text);
}

// Single-attempt per model; stop immediately on 429 quota exhaustion


async function askGemini(prompt) {
  if (process.env.MOCK_AI_FILE) return JSON.parse(fs.readFileSync(process.env.MOCK_AI_FILE, 'utf8'));
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log('::warning::GEMINI_API_KEY not set → skipping AI fetch, only dates/sorting are updated.');
    return null;
  }
  let lastErr;
  for (const model of [...new Set(MODELS)]) {
    try {
      const answer = await callModel(model, apiKey, prompt);
      console.log(`Gemini answer from ${model}.`);
      return answer;
    } catch (err) {
      lastErr = err;
      console.warn(`${err.message}`);
      if (err.status === 429) {
        console.log('::warning::Gemini 429 quota reached → stopping retries to preserve quota.');
        return null; // Existing data safe rahega, baar-baar API hit nahi hogi
      }
      if (err.status === 404 || err.status === 400) continue; // Try next model
    }
  }
  throw lastErr;
}


// ---------------------------------------------------------------------------
// Merge
// ---------------------------------------------------------------------------
function merge(existing, incoming, today) {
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
    const listedAlready = Boolean(cur.listingPrice && cur.listingDate && cur.listingDate <= today);
    let changed = false;
    for (const k of ['category', 'price', 'lotSize', 'openDate', 'closeDate', 'listingDate', 'listingPrice']) {
      if (row[k] !== null && row[k] !== undefined && row[k] !== cur[k]) {
        cur[k] = row[k];
        changed = true;
      }
    }
    if (!listedAlready && row.gmp !== null && row.gmp !== cur.gmp) {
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
    console.log(`Date-only run for ${today}: pages re-sort by date, no AI call.`);
  } else {
    const pending = ipos
      .filter((r) => r.closeDate && r.closeDate < today && !(r.listingPrice && r.listingDate))
      .map((r) => r.name);
    try {
      const answer = await askGemini(buildPrompt(today, pending));
      if (answer) {
        const rows = (Array.isArray(answer.ipos) ? answer.ipos : []).map(normaliseRow).filter(Boolean);
        console.log(`AI returned ${answer.ipos?.length ?? 0} rows, ${rows.length} valid.`);
        if (rows.length > 0) {
          const { list, added, updated } = merge(ipos, rows, today);
          ipos = list;
          data.lastFetched = istNowStamp();
          console.log(`Merged: ${added} new, ${updated} updated.`);
        } else {
          console.log('::warning::No valid rows → keeping existing data unchanged.');
        }
      }
    } catch (err) {
      console.log(`::error::AI fetch failed, keeping existing data: ${err.message}`);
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
