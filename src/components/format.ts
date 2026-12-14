/** Indian number formatting: ₹1,23,456 */
export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

/** Signed rupee, e.g. ₹70 or -₹5 (matches the design) */
export const signedInr = (n: number) => (n < 0 ? `-${inr(Math.abs(n))}` : inr(n));

export const pct = (n: number, digits = 1) => `${n >= 0 ? '+' : ''}${n.toFixed(digits)}%`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-10-28" -> "28 Oct 2026" (no Date parsing => no timezone surprises) */
export const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
};
