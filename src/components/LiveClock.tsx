'use client';

import { useEffect, useState } from 'react';
import { SITE_DATE } from '@/data/ipoData';

const fmt = (d: Date) => {
  const date = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d);
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(d);
  return `${date} (${time})`;
};

/** Live IST date/time pill, e.g. "14 Dec 2026 (12:44 PM)". Static HTML shows the data date until JS hydrates. */
export function LiveClock() {
  const [now, setNow] = useState<string>(SITE_DATE.en);
  useEffect(() => {
    const tick = () => setNow(fmt(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-medium text-slate-700 sm:text-sm">
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-brand" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" strokeLinecap="round" />
      </svg>
      <span suppressHydrationWarning>{now}</span>
    </span>
  );
}
