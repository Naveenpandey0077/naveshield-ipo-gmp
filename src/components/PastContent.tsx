'use client';

import { useMemo, useState } from 'react';
import { listingReturn, pastIpos, sidebarNotes, SITE_DATE, type PastIpo } from '@/data/ipoData';
import { AdSlot } from './AdSlot';
import { useLang } from './LanguageProvider';
import { CautionCard, PageHeading, PageShell } from './PageShell';
import { fmtDate, inr, pct, signedInr } from './format';

const PAGE_SIZE = 6;
type MonthKey = string; // 'YYYY-MM' or 'all'
type StatusKey = 'all' | 'gain' | 'discount' | 'pending';

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_HI = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

/** This month and the 2 before it (covers the 60-day window), from SITE_DATE. */
function monthKeys(): string[] {
  const [y, m] = SITE_DATE.iso.split('-').map(Number);
  return [0, 1, 2].map((back) => {
    const d = new Date(Date.UTC(y, m - 1 - back, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  });
}
const monthLabel = (key: string, lang: 'hi' | 'en') => {
  const [y, m] = key.split('-').map(Number);
  return `${(lang === 'hi' ? MONTHS_HI : MONTHS_EN)[m - 1]} ${y}`;
};

const gmpCls = (v: number | null) => (v === null ? 'text-slate-500' : v >= 0 ? 'text-gain' : 'text-loss');

function ReturnBadge({ ret, label }: { ret: number | null; label: string }) {
  if (ret === null) {
    return <span className="inline-block whitespace-nowrap rounded-full bg-slate-500 px-2.5 py-0.5 text-xs font-semibold text-white">{label}</span>;
  }
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold text-white ${ret >= 0 ? 'bg-gain' : 'bg-loss'}`}>
      {pct(ret)} ({label})
    </span>
  );
}

/** Page numbers with ellipsis: 1 2 3 4 … 12 */
function pageList(current: number, total: number): (number | '…')[] {
  if (total <= 6) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | '…')[] = [];
  const start = Math.max(1, Math.min(current - 1, total - 4));
  const end = Math.min(total - 1, start + 3);
  for (let p = start; p <= end; p++) out.push(p);
  if (start > 1) out.unshift(1, '…');
  if (end < total - 1) out.push('…');
  out.push(total);
  return out;
}

/** Page 3 — Past IPO (/past-ipo). IPOs closed or listed in the last 60 days (window applied in ipoData). */
export function PastContent() {
  const { t, lang } = useLang();
  const p = t.past;
  const [query, setQuery] = useState('');
  const [month, setMonth] = useState<MonthKey>('all');
  const [status, setStatus] = useState<StatusKey>('all');
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pastIpos
      .filter((r) => !q || r.name.toLowerCase().includes(q))
      .filter((r) => month === 'all' || r.date.startsWith(month))
      .filter((r) => {
        const ret = listingReturn(r);
        if (status === 'all') return true;
        if (status === 'pending') return ret === null;
        if (ret === null) return false;
        return status === 'gain' ? ret >= 0 : ret < 0;
      });
  }, [query, month, status]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const tag = (r: PastIpo) => {
    const ret = listingReturn(r);
    if (ret === null) return p.tags.pending;
    if (ret < 0) return p.tags.discount;
    if (ret >= 50) return p.tags.bumper;
    if (ret < 5) return p.tags.normal;
    return p.tags.gain;
  };

  const resetPage = <T,>(fn: (v: T) => void) => (v: T) => {
    fn(v);
    setPage(1);
  };

  const selectCls =
    'rounded-lg border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

  return (
    <PageShell
      sideCard={
        <>
          <p className="font-semibold text-ink">{p.sideTitle}</p>
          <p className="mt-1 text-slate-600">{sidebarNotes.past[lang]}</p>
        </>
      }
    >
      <PageHeading title={p.title} subtitle={p.subtitle} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">{p.search}</span>
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => resetPage(setQuery)(e.target.value)}
            placeholder={p.search}
            className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </label>
        <select aria-label="Month" value={month} onChange={(e) => resetPage(setMonth)(e.target.value as MonthKey)} className={selectCls}>
          {monthKeys().map((m) => (
            <option key={m} value={m}>
              {monthLabel(m, lang)}
            </option>
          ))}
          <option value="all">{p.monthAll}</option>
        </select>
        <select aria-label="Status" value={status} onChange={(e) => resetPage(setStatus)(e.target.value as StatusKey)} className={selectCls}>
          {(['all', 'gain', 'discount', 'pending'] as const).map((s) => (
            <option key={s} value={s}>
              {p.statusFilter[s]}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile: one card per IPO (no horizontal scrolling) */}
      <ul className="space-y-3 sm:hidden">
        {visible.map((r) => {
          const ret = listingReturn(r);
          return (
            <li key={r.id} className="rounded-xl border border-line bg-white p-3 text-sm shadow-sm">
              <div className="mb-2 flex items-start justify-between gap-2">
                <span className="font-semibold text-ink">{r.name}</span>
                <ReturnBadge ret={ret} label={tag(r)} />
              </div>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
                <dt className="text-slate-500">{p.cols.issue}</dt>
                <dd className="text-right">{inr(r.issuePrice)}</dd>
                <dt className="text-slate-500">{p.cols.gmp}</dt>
                <dd className={`text-right ${gmpCls(r.finalGmp)}`}>{r.finalGmp === null ? '—' : signedInr(r.finalGmp)}</dd>
                <dt className="text-slate-500">{p.cols.listing}</dt>
                <dd className="text-right">{r.listingPrice === null ? p.notListed : inr(r.listingPrice)}</dd>
                <dt className="text-slate-500">{r.listed ? p.cols.date : p.cols.closed}</dt>
                <dd className="text-right">{fmtDate(r.date)}</dd>
              </dl>
            </li>
          );
        })}
        {visible.length === 0 && <li className="rounded-xl border border-line bg-white p-4 text-center text-slate-500">{p.empty}</li>}
      </ul>

      <div className="hidden overflow-x-auto rounded-xl border border-line bg-white shadow-sm sm:block">
        <table className="w-full min-w-[680px] text-sm">
          <caption className="sr-only">{p.title}</caption>
          <thead className="border-b border-line bg-slate-50 text-left text-ink">
            <tr>
              <th className="px-3 py-2.5 font-semibold">{p.cols.name}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{p.cols.issue}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{p.cols.gmp}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{p.cols.listing}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{p.cols.ret}</th>
              <th className="px-3 py-2.5 font-semibold">{p.cols.date}</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-slate-500">
                  {p.empty}
                </td>
              </tr>
            )}
            {visible.map((r) => {
              const ret = listingReturn(r);
              return (
                <tr key={r.id} className="border-b border-line last:border-0 hover:bg-slate-50">
                  <td className="whitespace-nowrap px-3 py-2.5">{r.name}</td>
                  <td className="px-3 py-2.5 text-right">{inr(r.issuePrice)}</td>
                  <td className={`px-3 py-2.5 text-right ${gmpCls(r.finalGmp)}`}>{r.finalGmp === null ? '—' : signedInr(r.finalGmp)}</td>
                  <td className="px-3 py-2.5 text-right">{r.listingPrice === null ? p.notListed : inr(r.listingPrice)}</td>
                  <td className="px-3 py-2.5 text-right">
                    <ReturnBadge ret={ret} label={tag(r)} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    {fmtDate(r.date)}
                    {!r.listed && <span className="block text-[11px] text-slate-500">{p.cols.closed}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-sm">
        <button
          type="button"
          disabled={current === 1}
          onClick={() => setPage(current - 1)}
          className="rounded-md border border-line bg-white px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {p.prev}
        </button>
        {pageList(current, totalPages).map((n, i) =>
          n === '…' ? (
            <span key={`e${i}`} className="px-2 text-slate-400">
              …
            </span>
          ) : (
            <button
              key={n}
              type="button"
              onClick={() => setPage(n)}
              aria-current={n === current ? 'page' : undefined}
              className={`min-w-[34px] rounded-md px-2.5 py-1.5 ${n === current ? 'border border-line bg-slate-100 font-semibold' : 'hover:bg-slate-100'}`}
            >
              {n}
            </button>
          ),
        )}
        <button
          type="button"
          disabled={current === totalPages}
          onClick={() => setPage(current + 1)}
          className="rounded-md border border-line bg-white px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {p.next}
        </button>
      </nav>

      <AdSlot size="728x90" />

      <CautionCard>
        <span aria-hidden="true">⚠️ </span>
        <strong>{p.noteLabel}</strong> {p.note}
      </CautionCard>
    </PageShell>
  );
}