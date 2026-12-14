/**
 * ============================================================================
 *  GOOGLE ADSENSE CONFIG — the ONLY file you edit after AdSense approval.
 *  Full walkthrough: ADSENSE_GUIDE.md (project root).
 * ============================================================================
 *  1. ADSENSE_CLIENT_ID: your publisher id, e.g. 'ca-pub-1234567890123456'
 *  2. AD_SLOTS: the numeric "data-ad-slot" id of each ad unit you create in AdSense.
 *  - While the client id still contains XXXXXXXX the AdSense script is NOT loaded and neat
 *    placeholder boxes are shown.
 *  - Set the client id as soon as you apply (AdSense must see its script during site review).
 *  - Set each slot id after approval, when you create the 3 ad units. Until then that box stays a placeholder.
 */
export const ADSENSE_CLIENT_ID = 'ca-pub-XXXXXXXXXXXXXXXX'; // <-- PASTE YOUR PUBLISHER ID HERE

export const AD_SLOTS = {
  /** Left sticky sidebar — 160x600 "Wide Skyscraper" display unit */
  left160x600: '1111111111', // <-- PASTE 160x600 AD UNIT SLOT ID
  /** Right sticky sidebar — 300x600 "Half Page" display unit */
  right300x600: '2222222222', // <-- PASTE 300x600 AD UNIT SLOT ID
  /** In-content banner below tables — 728x90 responsive display unit */
  banner728x90: '3333333333', // <-- PASTE 728x90 AD UNIT SLOT ID
} as const;

/** true once a real publisher id is set -> the AdSense script loads (needed for AdSense site review). */
export const ADSENSE_ENABLED = !ADSENSE_CLIENT_ID.includes('XXXX');

/** An ad unit only requests ads once its real slot id is set (placeholder ids are 10 repeated digits). */
export const isSlotReady = (slot: string) => ADSENSE_ENABLED && /^\d{6,}$/.test(slot) && !/^(\d)\1+$/.test(slot);
