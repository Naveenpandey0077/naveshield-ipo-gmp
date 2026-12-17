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

export interface UpcomingIpo {
  /** URL-safe unique id */
  id: string;
  name: string;
  /** Upper end of the price band, in ₹ (0 if TBA) */
  price: number;
  /** Shares per lot */
  lotSize: number;
  /** Current grey market premium per share, in ₹ (0 if not yet active) */
  gmp: number;
  /** ISO opening date YYYY-MM-DD */
  openDate: string;
  /** ISO closing date YYYY-MM-DD */
  closeDate: string;
  category?: 'Mainboard' | 'SME';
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
  iso: '2026-12-18',
  short: '18 Dec',
  en: '18 Dec 2026',
  hi: '18 दिसंबर, 2026',
};

/** SEBI advisory date referenced across the site. */
export const SEBI_ADVISORY = { en: '23 Nov 2026', hi: '23 नवंबर 2026' };

export const todayIpos: TodayIpo[] = [
  {
    id: 'sillverton-industries',
    name: 'Sillverton Industries IPO',
    price: 72,
    lotSize: 208,
    gmp: 6,
    status: 'ClosingToday',
    closeDate: '2026-12-18'
  },
  {
    id: 'svatantra-microfin',
    name: 'Svatantra Microfin IPO',
    price: 110,
    lotSize: 136,
    gmp: 1,
    status: 'ClosingToday',
    closeDate: '2026-12-18'
  },
  {
    id: 'carlsberg-india',
    name: 'Carlsberg India IPO',
    price: 425,
    lotSize: 35,
    gmp: 0,
    status: 'Open',
    closeDate: '2026-12-21'
  }
];

export const upcomingIpos: UpcomingIpo[] = [
  {
    id: 'carlsberg-india-upcoming',
    name: 'Carlsberg India IPO',
    price: 425,
    lotSize: 35,
    gmp: 0,
    openDate: '2026-12-17',
    closeDate: '2026-12-21',
    category: 'Mainboard',
  },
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
    hi: 'Sillverton Industries और Svatantra Microfin IPO कल (18 Dec) बंद हो रहे हैं; Carlsberg India IPO आज (17 Dec) से खुला है और 21 Dec तक उपलब्ध है।',
    en: 'Sillverton Industries and Svatantra Microfin IPOs close tomorrow (18 Dec); Carlsberg India IPO opened today (17 Dec) and remains open until 21 Dec.',
  },
  past: {
    hi: 'पिछले 2 महीनों (60 दिनों) में लिस्ट हुए प्रमुख IPO का वास्तविक रिटर्न रिकॉर्ड।',
    en: 'Actual listing return record of major IPOs listed in the last 2 months (60 days).',
  },
};

export const CONTACT_EMAIL = 'info@naveshield.com';
export const SITE_URL = 'https://ipo.naveshield.com';

// ----------------------------------------------------------------------------
// Derived values (do not edit)
// ----------------------------------------------------------------------------
export const estListingPrice = (ipo: TodayIpo) => ipo.price + ipo.gmp;
export const gmpPercent = (ipo: TodayIpo) => (ipo.gmp / ipo.price) * 100;
export const lotProfit = (ipo: TodayIpo, lots = 1) => ipo.gmp * ipo.lotSize * lots;
export const lotInvestment = (ipo: TodayIpo, lots = 1) => ipo.price * ipo.lotSize * lots;
export const listingReturn = (p: PastIpo) => ((p.listingPrice - p.issuePrice) / p.issuePrice) * 100;
