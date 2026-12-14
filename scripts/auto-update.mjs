import fs from 'node:fs';
import path from 'node:path';

// Gemini API + Google Search Grounding से ताज़ा IPO डेटा लाएं
async function fetchLiveIpoDataFromGemini(isoDate, enDate, currentToday, currentPast) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log('GEMINI_API_KEY not found. Skipping AI fetch and keeping existing IPO entries.');
    return null;
  }

  const prompt = `Today's date in India (IST) is ${enDate} (${isoDate}).
Search Google for current Indian Mainboard and major SME IPOs (Open today, Closing today, or Upcoming in the next 7 days) and their latest Grey Market Premium (GMP) in INR as of ${enDate}, plus any major Indian IPOs that got listed in the last 15 days.

Return ONLY a valid raw JSON object (no markdown fences, no explanation) with this exact structure:
{
  "todayIpos": [
    {
      "id": "url-safe-slug",
      "name": "Company Name IPO",
      "price": 100,
      "lotSize": 150,
      "gmp": 25,
      "status": "Open",
      "closeDate": "YYYY-MM-DD"
    }
  ],
  "newlyListedIpos": [
    {
      "id": "url-safe-slug",
      "name": "Company Name IPO",
      "issuePrice": 100,
      "finalGmp": 20,
      "listingPrice": 122,
      "listingDate": "YYYY-MM-DD"
    }
  ],
  "sidebarNote": {
    "hi": "1-2 short Hindi sentences summarizing today's open/closing IPOs.",
    "en": "1-2 short English sentences summarizing today's open/closing IPOs."
  }
}

Rules:
1. "price", "lotSize", "gmp", "issuePrice", "finalGmp", and "listingPrice" MUST be pure numbers (no ₹ symbol or strings). "gmp" can be negative or 0.
2. "status" must be strictly one of: "Open", "ClosingToday", or "Upcoming". If closeDate equals ${isoDate}, set status to "ClosingToday".
3. Do not include IPOs whose closeDate is strictly before ${isoDate} in "todayIpos".
4. Keep existing valid IPOs if they are still open/upcoming: ${JSON.stringify(currentToday)}.
5. Existing past IPOs for reference (do not duplicate): ${JSON.stringify(currentPast.map((p) => p.id))}.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: {
        temperature: 0.1,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API HTTP ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || '')
    .join('')
    .trim();

  if (!rawText) {
    throw new Error('Empty response from Gemini API');
  }

  // Markdown fences (```json ... ```) हटाएं यदि मौजूद हों
  const cleanedJson = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = JSON.parse(cleanedJson);

  // Strict Validation: सुनिश्चित करें कि डेटा सही और सुरक्षित है
  if (!Array.isArray(parsed.todayIpos)) {
    throw new Error('Invalid todayIpos array from AI');
  }

  const validToday = parsed.todayIpos.filter(
    (item) =>
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      typeof item.price === 'number' &&
      item.price > 0 &&
      typeof item.lotSize === 'number' &&
      item.lotSize > 0 &&
      typeof item.gmp === 'number' &&
      ['Open', 'ClosingToday', 'Upcoming'].includes(item.status)
  );

  const validNewlyListed = Array.isArray(parsed.newlyListedIpos)
    ? parsed.newlyListedIpos.filter(
        (item) =>
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.issuePrice === 'number' &&
          item.issuePrice > 0 &&
          typeof item.finalGmp === 'number' &&
          typeof item.listingPrice === 'number' &&
          item.listingPrice > 0 &&
          typeof item.listingDate === 'string'
      )
    : [];

  return {
    todayIpos: validToday,
    newlyListedIpos: validNewlyListed,
    sidebarNote: parsed.sidebarNote,
  };
}

async function run() {
  const dataFilePath = path.resolve('src/data/ipoData.ts');
  let content = fs.readFileSync(dataFilePath, 'utf8');

  // आज की तारीख (IST समय के अनुसार) निकालें
  const now = new Date();
  const istTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));

  const yyyy = istTime.getFullYear();
  const mm = String(istTime.getMonth() + 1).padStart(2, '0');
  const dd = String(istTime.getDate()).padStart(2, '0');
  const isoDate = `${yyyy}-${mm}-${dd}`;

  const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthsHi = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

  const monthIdx = istTime.getMonth();
  const dayNum = istTime.getDate();

  const shortDate = `${dayNum} ${monthsEn[monthIdx]}`;
  const enDate = `${dayNum} ${monthsEn[monthIdx]} ${yyyy}`;
  const hiDate = `${dayNum} ${monthsHi[monthIdx]}, ${yyyy}`;

  // मौजूदा todayIpos और pastIpos पढ़ें
  const todayMatch = content.match(/export const todayIpos: TodayIpo\[\] = (\[[\s\S]*?\]);/);
  const pastMatch = content.match(/export const pastIpos: PastIpo\[\] = (\[[\s\S]*?\]);/);

  let todayArr = todayMatch ? Function(`"use strict"; return (${todayMatch[1]});`)() : [];
  let pastArr = pastMatch ? Function(`"use strict"; return (${pastMatch[1]});`)() : [];

  // रात 12:05 AM IST (35 18 * * *) पर केवल तारीख और स्टेटस अपडेट होंगे (AI API कॉल स्किप होगी)
  // सुबह 6:00 AM IST (30 0 * * *) और मैन्युअल रन पर Gemini AI से ताज़ा डेटा आएगा
  const isMidnightDateOnlyRun = process.env.GITHUB_EVENT_SCHEDULE === '35 18 * * *';

  if (!isMidnightDateOnlyRun) {
    try {
      const aiResult = await fetchLiveIpoDataFromGemini(isoDate, enDate, todayArr, pastArr);
      if (aiResult) {
        if (aiResult.todayIpos.length > 0) {
          todayArr = aiResult.todayIpos;
          console.log(`AI fetched ${todayArr.length} active/upcoming IPOs.`);
        }
        if (aiResult.newlyListedIpos.length > 0) {
          const existingIds = new Set(pastArr.map((p) => p.id));
          const freshPast = aiResult.newlyListedIpos.filter((p) => !existingIds.has(p.id));
          pastArr = [...freshPast, ...pastArr];
          console.log(`Added ${freshPast.length} newly listed IPOs to pastIpos.`);
        }
        if (aiResult.sidebarNote?.hi && aiResult.sidebarNote?.en) {
          const safeHi = aiResult.sidebarNote.hi.replace(/'/g, "\\'");
          const safeEn = aiResult.sidebarNote.en.replace(/'/g, "\\'");
          content = content.replace(
            /home:\s*\{[\s\S]*?\},/,
            `home: {\n    hi: '${safeHi}',\n    en: '${safeEn}',\n  },`
          );
        }
      }
    } catch (aiErr) {
      console.error('AI fetch warning (falling back to existing IPO list):', aiErr.message);
    }
  } else {
    console.log('Midnight run (12:05 AM IST): Updating site date and closing statuses only (skipping AI fetch).');
  }

  // 1. SITE_DATE को आज की तारीख से अपडेट करें
  const newSiteDateBlock = `export const SITE_DATE = {
  iso: '${isoDate}',
  short: '${shortDate}',
  en: '${enDate}',
  hi: '${hiDate}',
};`;
  content = content.replace(/export const SITE_DATE = \{[\s\S]*?\};/, newSiteDateBlock);

  // 2. todayIpos से बंद हो चुके IPO हटाएं और आज बंद होने वालों का स्टेटस 'ClosingToday' करें
  const updatedToday = todayArr
    .filter((ipo) => !ipo.closeDate || ipo.closeDate >= isoDate)
    .map((ipo) => {
      if (ipo.closeDate === isoDate) {
        return { ...ipo, status: 'ClosingToday' };
      }
      return ipo;
    });

  const formattedToday = JSON.stringify(updatedToday, null, 2)
    .replace(/"([^"]+)":/g, '$1:')
    .replace(/"/g, "'");

  content = content.replace(
    /export const todayIpos: TodayIpo\[\] = \[[\s\S]*?\];/,
    `export const todayIpos: TodayIpo[] = ${formattedToday};`
  );

  // 3. pastIpos से 60 दिन (2 महीने) से पुराने रिकॉर्ड अपने-आप हटाएं
  const refTime = new Date(`${isoDate}T00:00:00Z`).getTime();
  const sixtyDaysMs = 60 * 24 * 60 * 60 * 1000;
  const cutoffTime = refTime - sixtyDaysMs;

  const filteredPast = pastArr
    .filter((ipo) => {
      const listedTime = new Date(`${ipo.listingDate}T00:00:00Z`).getTime();
      return Number.isFinite(listedTime) && listedTime >= cutoffTime;
    })
    .sort((a, b) => (b.listingDate > a.listingDate ? 1 : -1));

  const formattedPast = JSON.stringify(filteredPast, null, 2)
    .replace(/"([^"]+)":/g, '$1:')
    .replace(/"/g, "'");

  content = content.replace(
    /export const pastIpos: PastIpo\[\] = \[[\s\S]*?\];/,
    `export const pastIpos: PastIpo[] = ${formattedPast};`
  );

  fs.writeFileSync(dataFilePath, content, 'utf8');
  console.log(`Successfully updated NaveShield IPO data for ${enDate}`);
}

run().catch((err) => {
  console.error('Auto-update failed:', err);
  process.exit(1);
});