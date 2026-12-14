/**
 * ============================================================================
 *  NaveShield (ipo.naveshield.com) — SINGLE SOURCE OF TRUTH FOR ALL IPO DATA
 * ============================================================================
 */

export type IpoStatus = 'Open' | 'ClosingToday' | 'Upcoming';

export interface TodayIpo {
  /** URL-safe unique id */
  id: string;
  name: string;
  /** Upper end of the price band, in ₹ */
  price: number;
  /** Shares per lot */
  lotSize: number;
  /** Today's grey market premium per share, in ₹ (can be negative) */
  gmp: number;
  status: IpoStatus;
  /** ISO closing date YYYY-MM-DD (used by auto-update script) */
  closeDate?: string;
}

export interface PastIpo {
  id: string;
  name: string;
  issuePrice: number;
  finalGmp: number;
  listingPrice: number;
  /** ISO date YYYY-MM-DD */
  listingDate: string;
}

/** Date shown in the tagline, headings and table header. */
export const SITE_DATE = {
  iso: '2026-12-14',
  short: '14 Dec',
  en: '14 Dec 2026',
  hi: '14 दिसंबर, 2026',
};

/** SEBI advisory date referenced across the site. */
export const SEBI_ADVISORY = { en: '23 Nov 2026', hi: '23 नवंबर 2026' };

export const todayIpos: TodayIpo[] = [
  {
    id: 'oravel-stays-oyo',
    name: 'Oravel Stays (OYO) IPO',
    price: 13,
    lotSize: 1153,
    gmp: 0.3,
    status: 'Open',
    closeDate: '2026-12-15'
  },
  {
    id: 'atomberg-technologies',
    name: 'Atomberg Technologies IPO',
    price: 127,
    lotSize: 118,
    gmp: 58,
    status: 'Open',
    closeDate: '2026-12-15'
  },
  {
    id: 'lalbaba-engineering',
    name: 'Lalbaba Engineering IPO',
    price: 422,
    lotSize: 35,
    gmp: 85,
    status: 'ClosingToday',
    closeDate: '2026-12-14'
  }
];

export const pastIpos: PastIpo[] = [
  {
    id: 'gujarat-victory-forgings',
    name: 'Gujarat Victory Forgings IPO',
    issuePrice: 140,
    finalGmp: 22,
    listingPrice: 165,
    listingDate: '2026-12-10'
  },
  {
    id: 'milestone-gears',
    name: 'Milestone Gears IPO',
    issuePrice: 285,
    finalGmp: 48,
    listingPrice: 340,
    listingDate: '2026-12-04'
  },
  {
    id: 'encube-ethicals',
    name: 'Encube Ethicals IPO',
    issuePrice: 610,
    finalGmp: 85,
    listingPrice: 705,
    listingDate: '2026-11-26'
  },
  {
    id: 'vishwas-refoils',
    name: 'Vishwas Refoils IPO',
    issuePrice: 95,
    finalGmp: -4,
    listingPrice: 89,
    listingDate: '2026-11-18'
  },
  {
    id: 'foodlink-fb',
    name: 'Foodlink F&B Holdings IPO',
    issuePrice: 320,
    finalGmp: 40,
    listingPrice: 368,
    listingDate: '2026-11-06'
  },
  {
    id: 'shreeji-global',
    name: 'Shreeji Global FMCG IPO',
    issuePrice: 175,
    finalGmp: 12,
    listingPrice: 184,
    listingDate: '2026-10-22'
  }
];

/** Right-sidebar info cards (Hindi + English). */
export const sidebarNotes = {
  home: {
    hi: 'Lalbaba Engineering IPO आज बंद हो रहा है; OYO और Atomberg कल (15 Dec) तक खुले हैं।',
    en: 'Lalbaba Engineering IPO closes today; OYO and Atomberg remain open till tomorrow (15 Dec).',
  },
  past: {
    hi: 'पिछले 3 महीनों (90 दिनों) में लिस्ट हुए प्रमुख IPO का वास्तविक रिटर्न रिकॉर्ड।',
    en: 'Actual listing return record of major IPOs listed in the last 3 months (90 days).',
  },
};

export const CONTACT_EMAIL = 'contact@ipo.naveshield.com';
export const SITE_URL = 'https://ipo.naveshield.com';

// ----------------------------------------------------------------------------
// Derived values (do not edit)
// ----------------------------------------------------------------------------
export const estListingPrice = (ipo: TodayIpo) => ipo.price + ipo.gmp;
export const gmpPercent = (ipo: TodayIpo) => (ipo.gmp / ipo.price) * 100;
export const lotProfit = (ipo: TodayIpo, lots = 1) => ipo.gmp * ipo.lotSize * lots;
export const lotInvestment = (ipo: TodayIpo, lots = 1) => ipo.price * ipo.lotSize * lots;
export const listingReturn = (p: PastIpo) => ((p.listingPrice - p.issuePrice) / p.issuePrice) * 100;