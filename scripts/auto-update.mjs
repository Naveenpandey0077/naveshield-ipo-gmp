import fs from 'node:fs';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function run() {
  // जब यह स्क्रिप्ट रोज़ाना शेड्यूल (3:00 AM IST) पर चलेगी, तो 0 से 179 मिनट का रैंडम डिले लेगी
  // ताकि अपडेट सुबह 3:00 AM से 6:00 AM IST के बीच किसी भी रैंडम समय पर हो।
  // मैन्युअल रन (workflow_dispatch या लोकल टेस्ट) पर तुरंत चलेगी।
  if (process.env.GITHUB_EVENT_NAME === 'schedule') {
    const randomMinutes = Math.floor(Math.random() * 180);
    console.log(`Scheduled run: waiting ${randomMinutes} random minutes (between 3:00 AM and 6:00 AM IST)...`);
    await sleep(randomMinutes * 60 * 1000);
  }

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

  // 1. SITE_DATE को आज की तारीख से अपडेट करें
  const newSiteDateBlock = `export const SITE_DATE = {
  iso: '${isoDate}',
  short: '${shortDate}',
  en: '${enDate}',
  hi: '${hiDate}',
};`;
  content = content.replace(/export const SITE_DATE = \{[\s\S]*?\};/, newSiteDateBlock);

  // 2. todayIpos से बंद हो चुके IPO हटाएं और आज बंद होने वालों का स्टेटस 'ClosingToday' करें
  const todayMatch = content.match(/export const todayIpos: TodayIpo\[\] = (\[[\s\S]*?\]);/);
  if (todayMatch) {
    const todayArr = Function(`"use strict"; return (${todayMatch[1]});`)();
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
  }

  // 3. pastIpos से 60 दिन (2 महीने) से पुराने रिकॉर्ड अपने-आप हटाएं
  const pastMatch = content.match(/export const pastIpos: PastIpo\[\] = (\[[\s\S]*?\]);/);
  if (pastMatch) {
    const pastArr = Function(`"use strict"; return (${pastMatch[1]});`)();
    const refTime = new Date(`${isoDate}T00:00:00Z`).getTime();
    const sixtyDaysMs = 60 * 24 * 60 * 60 * 1000;
    const cutoffTime = refTime - sixtyDaysMs;

    const filteredPast = pastArr.filter((ipo) => {
      const listedTime = new Date(`${ipo.listingDate}T00:00:00Z`).getTime();
      return Number.isFinite(listedTime) && listedTime >= cutoffTime;
    });

    const formattedPast = JSON.stringify(filteredPast, null, 2)
      .replace(/"([^"]+)":/g, '$1:')
      .replace(/"/g, "'");

    content = content.replace(
      /export const pastIpos: PastIpo\[\] = \[[\s\S]*?\];/,
      `export const pastIpos: PastIpo[] = ${formattedPast};`
    );
  }

  fs.writeFileSync(dataFilePath, content, 'utf8');
  console.log(`Successfully updated NaveShield IPO data for ${enDate}`);
}

run().catch((err) => {
  console.error('Auto-update failed:', err);
  process.exit(1);
});