/**
 * ============================================================================
 *  NaveShield (ipo.naveshield.com) — IPO DATA LAYER
 * ============================================================================
 *  All raw IPO data lives in `ipos.json` (one list, every IPO once).
 *  `scripts/auto-update.mjs` rewrites that file every day:
 *    • 12:05 AM IST — only the date changes (siteDate)
 *    • 10:00 AM IST — free investorgain.com report brings fresh IPOs, GMP, listings
 *
 *  Which page an IPO shows on is decided HERE, from its dates vs siteDate (IST):
 *    • Upcoming  → openDate is after today
 *    • Today IPO → openDate ≤ today ≤ closeDate  (closeDate == today → "Closing Today")
 *    • Past IPO  → closeDate is before today, or it has already listed;
 *                  kept only for 60 days, older records disappear automatically.
 * ============================================================================
 */
import raw from './ipos.json';

export type IpoCategory = 'Mainboard' | 'SME';
export type IpoStatus = 'Open' | 'ClosingToday' | 'Upcoming';

/** One IPO as stored in ipos.json. Unknown values are null, never guessed. */
export interface IpoRecord {
  id: string;
  name: string;
  category?: IpoCategory;
  /** Upper end of the price band, ₹ (null = not announced yet) */
  price: number | null;
  /** Shares per lot (null = not announced yet) */
  lotSize: number | null;
  /** Latest grey market premium per share, ₹ (null = no GMP yet) */
  gmp: number | null;
  /** YYYY-MM-DD */
  openDate?: string | null;
  /** YYYY-MM-DD */
  closeDate?: string | null;
  /** YYYY-MM-DD */
  listingDate?: string | null;
  /** Actual listing price on NSE/BSE, ₹ */
  listingPrice?: number | null;
}

export interface TodayIpo {
  id: string;
  name: string;
  category: IpoCategory;
  price: number;
  lotSize: number;
  gmp: number | null;
  status: 'Open' | 'ClosingToday';
  closeDate: string;
}

export interface UpcomingIpo {
  id: string;
  name: string;
  category: IpoCategory;
  price: number | null;
  lotSize: number | null;
  gmp: number | null;
  openDate: string;
  closeDate: string;
}

export interface PastIpo {
  id: string;
  name: string;
  category: IpoCategory;
  issuePrice: number;
  /** Last GMP before listing (null = unknown) */
  finalGmp: number | null;
  /** null = closed but not listed yet */
  listingPrice: number | null;
  /** Listing date, or the close date while listing is pending (YYYY-MM-DD) */
  date: string;
  listed: boolean;
}

const data = raw as { siteDate: string; lastFetched: string | null; ipos: IpoRecord[] };

// ----------------------------------------------------------------------------
// Site date (IST) — rewritten every midnight by the GitHub Action
// ----------------------------------------------------------------------------
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_HI = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

const [Y, M, D] = data.siteDate.split('-').map(Number);

/** Date shown in the tagline, headings and table header. */
export const SITE_DATE = {
  iso: data.siteDate,
  short: `${D} ${MONTHS_EN[M - 1]}`,
  en: `${D} ${MONTHS_EN[M - 1]} ${Y}`,
  hi: `${D} ${MONTHS_HI[M - 1]}, ${Y}`,
};

/** When the 10 AM data fetch last succeeded (ISO timestamp, IST), or null. */
export const LAST_FETCHED = data.lastFetched;

/** SEBI advisory date referenced across the site. */
export const SEBI_ADVISORY = { en: '23 Nov 2026', hi: '23 नवंबर 2026' };

export const PAST_DAYS = 60;

// ----------------------------------------------------------------------------
// Classification by date
// ----------------------------------------------------------------------------
const today = SITE_DATE.iso;
const dayMs = 24 * 60 * 60 * 1000;
const cutoff = new Date(new Date(`${today}T00:00:00Z`).getTime() - PAST_DAYS * dayMs).toISOString().slice(0, 10);
const cat = (r: IpoRecord): IpoCategory => r.category ?? 'Mainboard';

function isPast(r: IpoRecord) {
  if (r.closeDate) return r.closeDate < today;
  return Boolean(r.listingDate && r.listingDate <= today);
}

/** Today IPO page: only IPOs open today. Earliest closing first. */
export const todayIpos: TodayIpo[] = data.ipos
  .filter((r) => r.openDate && r.closeDate && r.openDate <= today && today <= r.closeDate && r.price && r.lotSize)
  .map((r) => ({
    id: r.id,
    name: r.name,
    category: cat(r),
    price: r.price as number,
    lotSize: r.lotSize as number,
    gmp: r.gmp,
    status: r.closeDate === today ? ('ClosingToday' as const) : ('Open' as const),
    closeDate: r.closeDate as string,
  }))
  .sort((a, b) => a.closeDate.localeCompare(b.closeDate) || a.name.localeCompare(b.name));

/** Upcoming page: dates announced, not open yet. Soonest first. */
export const upcomingIpos: UpcomingIpo[] = data.ipos
  .filter((r) => r.openDate && r.closeDate && r.openDate > today)
  .map((r) => ({
    id: r.id,
    name: r.name,
    category: cat(r),
    price: r.price,
    lotSize: r.lotSize,
    gmp: r.gmp,
    openDate: r.openDate as string,
    closeDate: r.closeDate as string,
  }))
  .sort((a, b) => a.openDate.localeCompare(b.openDate) || a.name.localeCompare(b.name));

/** Past page: closed or listed within the last 60 days. Newest first. */
export const pastIpos: PastIpo[] = data.ipos
  .filter((r) => isPast(r) && r.price)
  .map((r) => {
    const listed = Boolean(r.listingPrice && r.listingDate && r.listingDate <= today);
    return {
      id: r.id,
      name: r.name,
      category: cat(r),
      issuePrice: r.price as number,
      finalGmp: r.gmp,
      listingPrice: listed ? (r.listingPrice as number) : null,
      date: (listed ? r.listingDate : r.closeDate ?? r.listingDate) as string,
      listed,
    };
  })
  .filter((p) => p.date && p.date >= cutoff)
  .sort((a, b) => b.date.localeCompare(a.date));

// ----------------------------------------------------------------------------
// Sidebar notes — written from the data, so they are never stale
// ----------------------------------------------------------------------------
const names = (list: { name: string }[]) => list.map((i) => i.name.replace(/ IPO$/, '')).join(', ');
const closingToday = todayIpos.filter((i) => i.status === 'ClosingToday');
const nextUp = upcomingIpos[0];

export const sidebarNotes = {
  home: {
    hi:
      todayIpos.length === 0
        ? `आज (${SITE_DATE.hi}) कोई IPO ओपन नहीं है।${nextUp ? ` अगला IPO: ${nextUp.name}, ${nextUp.openDate.slice(8)} ${MONTHS_HI[Number(nextUp.openDate.slice(5, 7)) - 1]} से।` : ''}`
        : `आज ${todayIpos.length} IPO ओपन हैं।${closingToday.length ? ` आज क्लोज: ${names(closingToday)}।` : ''}`,
    en:
      todayIpos.length === 0
        ? `No IPO is open today (${SITE_DATE.en}).${nextUp ? ` Next: ${nextUp.name}, opening ${nextUp.openDate.slice(8)} ${MONTHS_EN[Number(nextUp.openDate.slice(5, 7)) - 1]}.` : ''}`
        : `${todayIpos.length} IPOs are open today.${closingToday.length ? ` Closing today: ${names(closingToday)}.` : ''}`,
  },
  upcoming: {
    hi: upcomingIpos.length ? `${upcomingIpos.length} IPO की तारीख घोषित हो चुकी है। खुलते ही ये Today IPO पेज पर दिखेंगे।` : 'अभी किसी नए IPO की तारीख घोषित नहीं हुई है।',
    en: upcomingIpos.length ? `${upcomingIpos.length} IPOs have announced dates. They move to the Today IPO page the day they open.` : 'No new IPO dates have been announced yet.',
  },
  past: {
    hi: 'पिछले 2 महीनों (60 दिनों) में बंद या लिस्ट हुए IPO का रिकॉर्ड। इससे पुराने IPO अपने-आप हट जाते हैं।',
    en: 'IPOs that closed or listed in the last 2 months (60 days). Older ones are removed automatically.',
  },
};

export const CONTACT_EMAIL = 'info@naveshield.com';
export const SITE_URL = 'https://ipo.naveshield.com';

// ----------------------------------------------------------------------------
// Derived values (do not edit)
// ----------------------------------------------------------------------------
const g = (ipo: { gmp: number | null }) => ipo.gmp ?? 0;
export const estListingPrice = (ipo: TodayIpo) => ipo.price + g(ipo);
export const gmpPercent = (ipo: TodayIpo) => (g(ipo) / ipo.price) * 100;
export const lotProfit = (ipo: TodayIpo, lots = 1) => g(ipo) * ipo.lotSize * lots;
export const lotInvestment = (ipo: TodayIpo, lots = 1) => ipo.price * ipo.lotSize * lots;
export const listingReturn = (p: PastIpo) =>
  p.listingPrice === null ? null : ((p.listingPrice - p.issuePrice) / p.issuePrice) * 100;
