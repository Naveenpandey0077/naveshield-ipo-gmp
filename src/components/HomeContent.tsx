'use client';

import { useMemo, useState } from 'react';
import {
  estListingPrice,
  gmpPercent,
  lotInvestment,
  lotProfit,
  sidebarNotes,
  todayIpos,
  type IpoStatus,
} from '@/data/ipoData';
import { AdSlot } from './AdSlot';
import { useLang } from './LanguageProvider';
import { Card, CautionCard, PageHeading, PageShell } from './PageShell';
import { fmtDate, inr, pct, signedInr } from './format';

const MIN_LOTS = 1;
const MAX_LOTS = 50;

function formatGmpValue(val: number) {
  if (Number.isInteger(val)) return signedInr(val);
  const sign = val > 0 ? '+' : val < 0 ? '-' : '';
  return `${sign}₹${Math.abs(val).toFixed(2)}`;
}

function StatusPill({
  status,
  label,
}: {
  status: IpoStatus;
  label?: string;
}) {
  // ClosingToday भी असल में Open ही है, इसलिए Status कॉलम में एक समान हरा Open दिखेगा
  const isOpenLike = status === 'Open' || status === 'ClosingToday';
  const cls = isOpenLike ? 'bg-gain text-white' : 'bg-blue-600 text-white';

  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-xs font-semibold ${cls}`}>
      {label ?? 'Open'}
    </span>
  );
}

function ClosingTag({ lang }: { lang: 'hi' | 'en' }) {
  return (
    <span className="mt-0.5 inline-block w-fit rounded border border-amber-300 bg-amber-100 px-1.5 py-px text-[10px] font-semibold leading-tight text-amber-900">
      {lang === 'hi' ? 'आज क्लोज' : 'Closing Today'}
    </span>
  );
}

/** Page 1 — Today IPO (/). Sorted by earliest closing date first. */
export function HomeContent() {
  const { t, lang } = useLang();
  const h = t.home;

  // जिसकी क्लोजिंग डेट सबसे पहले (आज या नज़दीक) है, वह सबसे ऊपर रहेगा
  const sortedIpos = useMemo(() => {
    return [...todayIpos].sort((a, b) => {
      const da = a.closeDate ?? '9999-12-31';
      const db = b.closeDate ?? '9999-12-31';
      return da.localeCompare(db);
    });
  }, []);

  const [selectedId, setSelectedId] = useState(sortedIpos[0]?.id ?? '');
  const [lotsInput, setLotsInput] = useState('1');

  const selected = sortedIpos.find((i) => i.id === selectedId) ?? sortedIpos[0];
  const lots = useMemo(() => {
    const n = Math.floor(Number(lotsInput));
    if (!Number.isFinite(n) || n < MIN_LOTS) return MIN_LOTS;
    return Math.min(n, MAX_LOTS);
  }, [lotsInput]);

  const closeDateLabel = lang === 'hi' ? 'क्लोजिंग डेट' : 'Close Date';

  return (
    <PageShell
      sideCard={
        <>
          <p className="font-semibold text-ink">{h.sideTitle}</p>
          <p className="mt-1 text-slate-600">{sidebarNotes.home[lang]}</p>
        </>
      }
    >
      <PageHeading live title={h.title} subtitle={h.subtitle} />

      {selected && (
        <Card className="mb-4">
          <h2 className="mb-3 text-lg font-bold text-ink">{h.calcTitle}</h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <label className="flex items-center gap-2">
              <span>{h.selectIpo}</span>
              <select
                value={selected.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="rounded-md border border-line bg-white px-2 py-1.5 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              >
                {sortedIpos.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span>{h.lots}</span>
              <input
                type="number"
                inputMode="numeric"
                min={MIN_LOTS}
                max={MAX_LOTS}
                value={lotsInput}
                onChange={(e) => setLotsInput(e.target.value)}
                onBlur={() => setLotsInput(String(lots))}
                className="w-16 rounded-md border border-line px-2 py-1.5 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
              <span className="text-slate-500">
                ({(selected.lotSize * lots).toLocaleString('en-IN')} {h.shares})
              </span>
            </label>
          </div>
          <div
            aria-live="polite"
            className={`mt-3 rounded-lg border px-3 py-2 text-sm font-medium ${
              selected.gmp >= 0 ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-red-300 bg-red-50 text-red-900'
            }`}
          >
            {h.totalInvest} <strong>{inr(lotInvestment(selected, lots))}</strong> | {h.gmp}{' '}
            <strong>{formatGmpValue(selected.gmp)}</strong> | {h.estProfit}{' '}
            <strong className={selected.gmp >= 0 ? 'text-gain' : 'text-loss'}>
              {signedInr(Math.round(lotProfit(selected, lots)))} ({pct(gmpPercent(selected))} {h.listingGain})
            </strong>
          </div>
        </Card>
      )}

      {/* Mobile: one card per IPO (no horizontal scrolling) */}
      <ul className="space-y-3 sm:hidden">
        {sortedIpos.map((i) => (
          <li key={i.id} className="rounded-xl border border-line bg-white p-3 text-sm shadow-sm">
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="flex flex-col leading-tight">
                <span className="font-semibold text-ink">{i.name}</span>
                {i.status === 'ClosingToday' && <ClosingTag lang={lang} />}
              </div>
              <StatusPill
                status={i.status}
                label={i.status === 'ClosingToday' ? h.status.Open : h.status[i.status as 'Open' | 'Upcoming']}
              />
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
              <dt className="text-slate-500">{h.cols.price}</dt>
              <dd className="text-right">{inr(i.price)}</dd>
              <dt className="text-slate-500">{h.cols.gmp}</dt>
              <dd className={`text-right ${i.gmp >= 0 ? 'text-gain' : 'text-loss'}`}>
                {formatGmpValue(i.gmp)} ({pct(gmpPercent(i), 0)})
              </dd>
              <dt className="text-slate-500">{h.cols.listing}</dt>
              <dd className="text-right">{inr(estListingPrice(i))}</dd>
              <dt className="text-slate-500">{h.cols.profit}</dt>
              <dd className="text-right font-semibold">{signedInr(Math.round(lotProfit(i)))}</dd>
              <dt className="text-slate-500">{closeDateLabel}</dt>
              <dd className="text-right font-medium text-slate-700">{i.closeDate ? fmtDate(i.closeDate) : '—'}</dd>
            </dl>
          </li>
        ))}
        {sortedIpos.length === 0 && <li className="rounded-xl border border-line bg-white p-4 text-center text-slate-500">{h.empty}</li>}
      </ul>

      <div className="hidden overflow-x-auto rounded-xl border border-line bg-white shadow-sm sm:block">
        <table className="w-full min-w-[740px] text-sm">
          <caption className="sr-only">{h.title}</caption>
          <thead className="border-b border-line bg-slate-50 text-left text-ink">
            <tr>
              <th className="px-3 py-2.5 font-semibold">{h.cols.name}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{h.cols.price}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{h.cols.gmp}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{h.cols.listing}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{h.cols.profit}</th>
              <th className="px-3 py-2.5 font-semibold">{closeDateLabel}</th>
              <th className="px-3 py-2.5 text-center font-semibold">{h.cols.status}</th>
            </tr>
          </thead>
          <tbody>
            {sortedIpos.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                  {h.empty}
                </td>
              </tr>
            )}
            {sortedIpos.map((i) => (
              <tr key={i.id} className="border-b border-line last:border-0 hover:bg-slate-50">
                <td className="whitespace-nowrap px-3 py-2.5">
                  <div className="flex flex-col leading-tight">
                    <span className="font-medium text-ink">{i.name}</span>
                    {i.status === 'ClosingToday' && <ClosingTag lang={lang} />}
                  </div>
                </td>
                <td className="px-3 py-2.5 text-right">{inr(i.price)}</td>
                <td className={`px-3 py-2.5 text-right ${i.gmp >= 0 ? 'text-gain' : 'text-loss'}`}>
                  {formatGmpValue(i.gmp)} ({pct(gmpPercent(i), 0)})
                </td>
                <td className="px-3 py-2.5 text-right">{inr(estListingPrice(i))}</td>
                <td className="px-3 py-2.5 text-right">{signedInr(Math.round(lotProfit(i)))}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{i.closeDate ? fmtDate(i.closeDate) : '—'}</td>
                <td className="px-3 py-2.5 text-center">
                  <StatusPill
                    status={i.status}
                    label={i.status === 'ClosingToday' ? h.status.Open : h.status[i.status as 'Open' | 'Upcoming']}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdSlot size="728x90" />

      <div id="sebi-advisory">
        <CautionCard>
          <h2 className="mb-2 text-lg font-bold text-ink">{h.adviceTitle}</h2>
          <p>{h.adviceText}</p>
        </CautionCard>
      </div>
    </PageShell>
  );
}