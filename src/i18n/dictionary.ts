import { CONTACT_EMAIL, SEBI_ADVISORY, SITE_DATE } from '@/data/ipoData';

export type Lang = 'hi' | 'en';

/**
 * Every visible UI string in Hindi and English. The हिन्दी / English button in the header switches between them.
 * Hindi is the default (and what search engines see in the static HTML).
 */
const hi = {
  tagline: `सिर्फ आज का ताज़ा GMP | Live: ${SITE_DATE.en}`,
  nav: { today: 'Today IPO', upcoming: 'Upcoming IPO', past: 'Past IPO', about: 'About' },
  langButton: 'हिन्दी / English',
  warningLabel: 'चेतावनी (Disclaimer):',
  warningText: `यह अनऑफिशियल और अनरेगुलेटेड ग्रे मार्केट डेटा है (SEBI ${SEBI_ADVISORY.en} Advisory)। इसे निवेश की सलाह या लिस्टिंग गारंटी न मानें।`,
  adLabel: 'Advertisement',
  adBanner: 'Advertisement | 728x90 responsive banner',

  home: {
    title: 'आज का लाइव IPO GMP (Live Today Only)',
    subtitle: `ताज़ा अपडेट: आज ${SITE_DATE.hi} | पुराना डेटा नहीं, सिर्फ आज के भाव`,
    calcTitle: 'IPO प्रॉफिट कैलकुलेटर',
    selectIpo: 'IPO चुनें:',
    lots: 'लॉट संख्या (Lots):',
    shares: 'Shares',
    estProfit: 'अनुमानित मुनाफा:',
    listingGain: 'Listing Gain',
    totalInvest: 'कुल निवेश:',
    gmp: 'GMP:',
    cols: {
      name: 'IPO का नाम',
      price: 'प्राइस बैंड (Price)',
      gmp: `आज का GMP (${SITE_DATE.short})`,
      listing: 'अनुमानित लिस्टिंग प्राइस',
      profit: 'अनुमानित मुनाफा (1 Lot)',
      status: 'स्थिति (Status)',
    },
    status: { Open: 'Open', Upcoming: 'Upcoming' },
    empty: 'आज कोई IPO ओपन नहीं है। आने वाले IPO के लिए Upcoming IPO पेज देखें।',
    adviceTitle: '⚠️ आज का IPO विश्लेषण एवं SEBI महत्वपूर्ण एडवाइजरी',
    adviceText: `SEBI की ${SEBI_ADVISORY.hi} की एडवाइजरी के अनुसार, IPO का ग्रे मार्केट प्रीमियम (GMP) पूरी तरह अनौपचारिक (Unofficial) और अनियमित (Unregulated) होता है। इस वेबसाइट पर दिखाया गया डेटा केवल आज की तारीख (${SITE_DATE.hi}) के बाज़ार रुझानों और शैक्षणिक जानकारी के लिए है, जो कभी भी बदल सकता है। इसे किसी भी तरह की निवेश सलाह या लिस्टिंग प्राइस की गारंटी न मानें। किसी भी IPO में निवेश करने से पहले कंपनी के आधिकारिक RHP (Red Herring Prospectus) को ध्यान से पढ़ें और अपने SEBI-रजिस्टर्ड वित्तीय सलाहकार से परामर्श अवश्य लें।`,
    sideTitle: 'आज के मुख्य अपडेट:',
  },

  upcoming: {
    title: 'आने वाले IPO (Upcoming IPO)',
    subtitle: `जिनकी तारीख घोषित हो चुकी है पर अभी ओपन नहीं हुए | अपडेट: ${SITE_DATE.hi}`,
    cols: {
      name: 'IPO का नाम',
      type: 'प्रकार',
      price: 'प्राइस बैंड',
      lot: 'लॉट साइज',
      gmp: 'अभी का GMP',
      open: 'ओपन डेट',
      close: 'क्लोजिंग डेट',
    },
    tba: 'घोषित नहीं',
    empty: 'अभी किसी नए IPO की तारीख घोषित नहीं हुई है।',
    note: 'अपकमिंग IPO का GMP अक्सर ओपन होने से कुछ दिन पहले ही शुरू होता है, इसलिए कई जगह "—" दिख सकता है। प्राइस बैंड और लॉट साइज कंपनी की घोषणा के बाद अपडेट होते हैं।',
    noteLabel: 'ध्यान दें:',
    sideTitle: 'अपकमिंग अपडेट:',
  },

  past: {
    title: 'पुराने और लिस्टेड IPO का रिकॉर्ड (Past & Listed IPOs)',
    subtitle: 'पिछले 2 महीनों में बंद या लिस्ट हुए IPO: इश्यू प्राइस, अंतिम GMP और वास्तविक लिस्टिंग रिटर्न',
    search: 'IPO का नाम खोजें...',
    monthAll: 'सभी',
    statusFilter: { all: 'सभी IPO', gain: 'मुनाफा (Gain)', discount: 'डिस्काउंट (Discount)', pending: 'लिस्टिंग बाकी' },
    notListed: 'लिस्टिंग बाकी',
    cols: {
      name: 'IPO का नाम',
      issue: 'इश्यू प्राइस',
      gmp: 'अंतिम GMP',
      listing: 'लिस्टिंग प्राइस',
      ret: 'वास्तविक मुनाफा/लॉस (%)',
      date: 'लिस्टिंग तारीख',
      closed: 'क्लोज हुआ',
    },
    tags: { bumper: 'बंपर गेन', normal: 'सामान्य', gain: 'मुनाफा', discount: 'डिस्काउंट', pending: 'लिस्टिंग बाकी' },
    prev: '← पिछला',
    next: 'अगला →',
    empty: 'कोई IPO नहीं मिला। फ़िल्टर बदलकर देखें।',
    noteLabel: 'महत्वपूर्ण जानकारी:',
    note: 'यहाँ प्रदर्शित पुराना डेटा केवल इतिहास और शैक्षणिक रिकॉर्ड के लिए है। पुराना रिटर्न भविष्य की गारंटी नहीं होता। निवेश से पहले SEBI पंजीकृत सलाहकार की मदद लें।',
    sideTitle: 'मार्केट अपडेट:',
  },

  about: {
    title: 'हमारे बारे में (About NaveShield IPO GMP)',
    subtitle: 'पारदर्शी, तेज़ और सिर्फ आज का ताज़ा IPO ग्रे मार्केट प्रीमियम (GMP) ट्रैकर',
    missionTitle: 'हमारा उद्देश्य (Our Mission)',
    mission:
      'NaveShield (ipo.naveshield.com) एक स्वतंत्र एजुकेशनल और इंफॉर्मेशनल प्लेटफॉर्म है। हमारा मुख्य उद्देश्य भारतीय खुदरा निवेशकों (Retail Investors) को बिना किसी फालतू शोर या पुराने डेटा के, सीधे और साफ रूप से "सिर्फ आज का लाइव GMP" और अनुमानित मुनाफा कैलकुलेटर उपलब्ध कराना है।',
    whatTitle: 'हम क्या करते हैं? (What We Do)',
    what: [
      ['सिर्फ आज का ताज़ा GMP:', 'हम पुरानी और बंद हो चुकी जानकारियों को होमपेज पर नहीं दिखाते, सिर्फ वर्तमान में चालू IPO का भाव देते हैं।'],
      ['इंस्टेंट प्रॉफिट कैलकुलेटर:', 'यूज़र 1 क्लिक में लॉट संख्या डालकर अपना संभावित लिस्टिंग मुनाफा देख सकते हैं।'],
      ['ऐतिहासिक रिकॉर्ड (Past IPOs):', 'पिछले सभी IPO की अंतिम लिस्टिंग और GMP का पारदर्शी इतिहास।'],
      ['SEBI गाइडलाइंस के प्रति जागरूकता:', 'निवेशकों को ग्रे मार्केट के जोखिमों और नियमों के बारे में सतर्क करना।'],
    ] as [string, string][],
    disclaimerTitle: 'महत्वपूर्ण अस्वीकरण (Important Disclaimer & Transparency)',
    disclaimer:
      'NaveShield एक SEBI (Securities and Exchange Board of India) पंजीकृत निवेश सलाहकार (Investment Advisor) नहीं है। यहाँ प्रदर्शित GMP डेटा अनऑफिशियल मार्केट सूत्रों पर आधारित है। कृपया निवेश से पहले अपने अधिकृत वित्तीय सलाहकार (Financial Advisor) से सलाह लें।',
    contactTitle: 'संपर्क करें (Contact Us):',
    contact: `किसी भी सवाल, फीडबैक या विज्ञापन के लिए हमें संपर्क करें: `,
    sideTitle: 'त्वरित संपर्क:',
  },

  privacy: {
    breadcrumbHome: 'Home',
    breadcrumb: 'Privacy Policy & Disclaimer',
    title: 'Privacy Policy & Disclaimer (गोपनीयता नीति एवं अस्वीकरण)',
    subtitle: `NaveShield (ipo.naveshield.com) — Google AdSense एवं SEBI एडवाइजरी के अनुसार नियम व शर्तें | अंतिम अपडेट: ${SITE_DATE.hi.replace(',', '')}`,
    sections: [
      {
        id: 'privacy',
        title: '1. प्राइवेसी पॉलिसी (Privacy Policy - ipo.naveshield.com)',
        body: [
          'NaveShield पर हम अपने यूज़र्स की गोपनीयता का पूरा सम्मान करते हैं। हम किसी भी यूज़र का संवेदनशील व्यक्तिगत डेटा (जैसे नाम, फ़ोन नंबर, PAN, बैंक विवरण) एकत्र नहीं करते हैं। भाषा की पसंद (हिन्दी/English) केवल आपके ब्राउज़र में सेव होती है।',
          'हमारी साइट पर Google AdSense विज्ञापनों द्वारा कुकीज़ (Cookies) और DoubleClick DART कुकीज़ का उपयोग किया जाता है ताकि यूज़र्स को उनकी रुचि और ipo.naveshield.com व अन्य वेबसाइटों पर उनकी विज़िट के अनुसार प्रासंगिक विज्ञापन दिखाए जा सकें।',
          'यूज़र Google Ads Settings (adssettings.google.com) पर जाकर व्यक्तिगत (personalised) विज्ञापनों से ऑप्ट-आउट कर सकते हैं, या www.aboutads.info पर तीसरे पक्ष की कुकीज़ से बाहर निकल सकते हैं। आप चाहें तो अपने ब्राउज़र सेटिंग्स से कुकीज़ को डिसेबल भी कर सकते हैं।',
        ],
      },
      {
        id: 'sebi',
        title: '2. SEBI वित्तीय अस्वीकरण (Financial Disclaimer)',
        body: [
          `SEBI की ${SEBI_ADVISORY.hi} की एडवाइजरी के अनुसार, NaveShield (ipo.naveshield.com) पर प्रदर्शित IPO Grey Market Premium (GMP) पूरी तरह से अनऑफिशियल, अनरेगुलेटेड और अनुमानित डेटा है। हम SEBI पंजीकृत वित्तीय सलाहकार नहीं हैं। यहाँ दी गई जानकारी केवल शैक्षणिक और सूचनात्मक उद्देश्यों के लिए है। इसे निवेश की सिफारिश, सलाह, या गारंटीशुदा लिस्टिंग प्राइस न मानें। किसी भी IPO में निवेश करने से पहले अपने अधिकृत वित्तीय सलाहकार से परामर्श अवश्य लें।`,
        ],
      },
      {
        id: 'data',
        title: '3. डेटा की सटीकता और सीमाएँ (Data Accuracy)',
        body: [
          'ग्रे मार्केट का डेटा अनौपचारिक सूत्रों पर आधारित होता है और इसमें तेज़ी से बदलाव हो सकता है। NaveShield किसी भी वित्तीय हानि या निर्णय के लिए ज़िम्मेदार नहीं होगा। निवेश करने से पहले आधिकारिक RHP और SEBI दस्तावेज़ों की जांच स्वयं करें।',
        ],
      },
      {
        id: 'contact',
        title: '4. संपर्क एवं सहायता (Contact Information)',
        body: [`प्राइवेसी पॉलिसी या डिस्क्लेमर के संबंध में किसी भी सवाल के लिए संपर्क करें: ${CONTACT_EMAIL}`],
      },
    ],
    sideTitle: 'आधिकारिक डोमेन:',
  },

  footer: {
    disclaimer: 'Disclaimer',
    privacy: 'Privacy Policy',
    contact: 'Contact Us',
    upcoming: 'Upcoming IPO',
    past: 'Past IPO',
    about: 'About',
    sebi: 'SEBI Investor Caution',
  },
};

export type Dictionary = typeof hi;

const en: Dictionary = {
  tagline: `Only today's fresh GMP | Live: ${SITE_DATE.en}`,
  nav: { today: 'Today IPO', upcoming: 'Upcoming IPO', past: 'Past IPO', about: 'About' },
  langButton: 'हिन्दी / English',
  warningLabel: 'Warning (Disclaimer):',
  warningText: `This is unofficial and unregulated grey market data (SEBI ${SEBI_ADVISORY.en} Advisory). Do not treat it as investment advice or a listing guarantee.`,
  adLabel: 'Advertisement',
  adBanner: 'Advertisement | 728x90 responsive banner',

  home: {
    title: 'Live IPO GMP Today (Live Today Only)',
    subtitle: `Latest update: today, ${SITE_DATE.en} | No stale data, only today's prices`,
    calcTitle: 'IPO Profit Calculator',
    selectIpo: 'Select IPO:',
    lots: 'Number of Lots:',
    shares: 'Shares',
    estProfit: 'Estimated profit:',
    listingGain: 'Listing Gain',
    totalInvest: 'Total investment:',
    gmp: 'GMP:',
    cols: {
      name: 'IPO Name',
      price: 'Price Band',
      gmp: `Today's GMP (${SITE_DATE.short})`,
      listing: 'Est. Listing Price',
      profit: 'Est. Profit (1 Lot)',
      status: 'Status',
    },
    status: { Open: 'Open', Upcoming: 'Upcoming' },
    empty: 'No IPO is open today. See the Upcoming IPO page for what is next.',
    adviceTitle: "⚠️ Today's IPO Analysis & Important SEBI Advisory",
    adviceText: `As per SEBI's advisory of ${SEBI_ADVISORY.en}, the IPO grey market premium (GMP) is completely unofficial and unregulated. The data on this website reflects market trends for today (${SITE_DATE.en}) for educational purposes only and can change at any time. Do not treat it as investment advice or a guarantee of the listing price. Before investing in any IPO, read the company's official RHP (Red Herring Prospectus) carefully and consult your SEBI-registered financial advisor.`,
    sideTitle: "Today's Highlights:",
  },

  upcoming: {
    title: 'Upcoming IPOs',
    subtitle: `Dates announced, not open yet | Updated: ${SITE_DATE.en}`,
    cols: {
      name: 'IPO Name',
      type: 'Type',
      price: 'Price Band',
      lot: 'Lot Size',
      gmp: 'Current GMP',
      open: 'Open Date',
      close: 'Close Date',
    },
    tba: 'TBA',
    empty: 'No new IPO dates have been announced yet.',
    note: 'GMP for upcoming IPOs usually starts only a few days before they open, so you may see "—". Price band and lot size update once the company announces them.',
    noteLabel: 'Note:',
    sideTitle: 'Upcoming Update:',
  },

  past: {
    title: 'Past & Listed IPOs Record',
    subtitle: 'IPOs closed or listed in the last 2 months: issue price, final GMP and actual listing returns',
    search: 'Search IPO name...',
    monthAll: 'All',
    statusFilter: { all: 'All IPOs', gain: 'Gain', discount: 'Discount', pending: 'Listing pending' },
    notListed: 'Listing pending',
    cols: {
      name: 'IPO Name',
      issue: 'Issue Price',
      gmp: 'Final GMP',
      listing: 'Listing Price',
      ret: 'Actual Gain/Loss (%)',
      date: 'Listing Date',
      closed: 'Closed',
    },
    tags: { bumper: 'Bumper Gain', normal: 'Flat', gain: 'Gain', discount: 'Discount', pending: 'Listing pending' },
    prev: '← Previous',
    next: 'Next →',
    empty: 'No IPOs found. Try changing the filters.',
    noteLabel: 'Important:',
    note: 'Historical data shown here is for record and educational purposes only. Past returns do not guarantee future results. Consult a SEBI-registered advisor before investing.',
    sideTitle: 'Market Update:',
  },

  about: {
    title: 'About Us (About NaveShield IPO GMP)',
    subtitle: "A transparent, fast tracker of only today's fresh IPO grey market premium (GMP)",
    missionTitle: 'Our Mission',
    mission:
      'NaveShield (ipo.naveshield.com) is an independent educational and informational platform. Our mission is to give Indian retail investors a clean, clutter-free view of "only today\'s live GMP" along with an instant estimated profit calculator, without noise or stale data.',
    whatTitle: 'What We Do',
    what: [
      ["Only today's fresh GMP:", "We don't show old or closed IPOs on the home page, only the prices of IPOs that are currently live."],
      ['Instant profit calculator:', 'Enter the number of lots and see your estimated listing profit in one click.'],
      ['Historical record (Past IPOs):', 'A transparent history of final GMP and actual listing for past IPOs.'],
      ['SEBI guidelines awareness:', 'Keeping investors alert to the risks and rules of the grey market.'],
    ],
    disclaimerTitle: 'Important Disclaimer & Transparency',
    disclaimer:
      'NaveShield is not a SEBI (Securities and Exchange Board of India) registered investment advisor. The GMP data shown here is based on unofficial market sources. Please consult your authorised financial advisor before investing.',
    contactTitle: 'Contact Us:',
    contact: 'For any question, feedback or advertising, write to us: ',
    sideTitle: 'Quick Contact:',
  },

  privacy: {
    breadcrumbHome: 'Home',
    breadcrumb: 'Privacy Policy & Disclaimer',
    title: 'Privacy Policy & Disclaimer',
    subtitle: `NaveShield (ipo.naveshield.com) — Terms as per Google AdSense and SEBI advisory | Last updated: ${SITE_DATE.en}`,
    sections: [
      {
        id: 'privacy',
        title: '1. Privacy Policy (ipo.naveshield.com)',
        body: [
          'At NaveShield we fully respect the privacy of our users. We do not collect any sensitive personal data (such as name, phone number, PAN or bank details). Your language choice (Hindi/English) is stored only in your own browser.',
          'Google AdSense ads on this site use cookies, including the DoubleClick DART cookie, to serve relevant ads based on your interests and your visits to ipo.naveshield.com and other websites.',
          'You can opt out of personalised advertising at Google Ads Settings (adssettings.google.com), or opt out of third-party vendor cookies at www.aboutads.info. You can also disable cookies in your browser settings.',
        ],
      },
      {
        id: 'sebi',
        title: '2. SEBI Financial Disclaimer',
        body: [
          `As per SEBI's advisory of ${SEBI_ADVISORY.en}, the IPO Grey Market Premium (GMP) shown on NaveShield (ipo.naveshield.com) is completely unofficial, unregulated and estimated data. We are not a SEBI-registered financial advisor. The information here is for educational and informational purposes only. Do not treat it as an investment recommendation, advice, or a guaranteed listing price. Always consult your authorised financial advisor before investing in any IPO.`,
        ],
      },
      {
        id: 'data',
        title: '3. Data Accuracy & Limitations',
        body: [
          'Grey market data comes from informal sources and can change rapidly. NaveShield is not responsible for any financial loss or decision. Verify the official RHP and SEBI documents yourself before investing.',
        ],
      },
      {
        id: 'contact',
        title: '4. Contact Information',
        body: [`For any question about this Privacy Policy or Disclaimer, contact: ${CONTACT_EMAIL}`],
      },
    ],
    sideTitle: 'Official Domain:',
  },

  footer: {
    disclaimer: 'Disclaimer',
    privacy: 'Privacy Policy',
    contact: 'Contact Us',
    upcoming: 'Upcoming IPO',
    past: 'Past IPO',
    about: 'About',
    sebi: 'SEBI Investor Caution',
  },
};

export const dictionaries: Record<Lang, Dictionary> = { hi, en };
