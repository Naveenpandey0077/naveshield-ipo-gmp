'use client';

import { sidebarNotes, upcomingIpos, type UpcomingIpo } from '@/data/ipoData';
import { AdSlot } from './AdSlot';
import { useLang } from './LanguageProvider';
import { CautionCard, PageHeading, PageShell } from './PageShell';
import { fmtDate, inr, signedInr } from './format';

const gmpCls = (v: number | null) => (v === null ? 'text-slate-500' : v >= 0 ? 'text-gain' : 'text-loss');

function TypePill({ ipo }: { ipo: UpcomingIpo }) {
  const sme = ipo.category === 'SME';
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        sme ? 'bg-slate-200 text-slate-800' : 'bg-blue-600 text-white'
      }`}
    >
      {sme ? 'SME' : 'Mainboard'}
    </span>
  );
}

/** Page 2 — Upcoming IPO (/upcoming-ipo). Dates announced, not open yet. Soonest first. */
export function UpcomingContent() {
  const { t, lang } = useLang();
  const u = t.upcoming;
  const price = (i: UpcomingIpo) => (i.price ? inr(i.price) : u.tba);
  const lot = (i: UpcomingIpo) => (i.lotSize ? i.lotSize.toLocaleString('en-IN') : u.tba);
  const gmp = (i: UpcomingIpo) => (i.gmp === null ? '—' : signedInr(i.gmp));

  return (
    <PageShell
      sideCard={
        <>
          <p className="font-semibold text-ink">{u.sideTitle}</p>
          <p className="mt-1 text-slate-600">{sidebarNotes.upcoming[lang]}</p>
        </>
      }
    >
      <PageHeading title={u.title} subtitle={u.subtitle} />

      {/* Mobile: one card per IPO */}
      <ul className="space-y-3 sm:hidden">
        {upcomingIpos.map((i) => (
          <li key={i.id} className="rounded-xl border border-line bg-white p-3 text-sm shadow-sm">
            <div className="mb-2 flex items-start justify-between gap-2">
              <span className="font-semibold text-ink">{i.name}</span>
              <TypePill ipo={i} />
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
              <dt className="text-slate-500">{u.cols.open}</dt>
              <dd className="text-right font-medium">{fmtDate(i.openDate)}</dd>
              <dt className="text-slate-500">{u.cols.close}</dt>
              <dd className="text-right">{fmtDate(i.closeDate)}</dd>
              <dt className="text-slate-500">{u.cols.price}</dt>
              <dd className="text-right">{price(i)}</dd>
              <dt className="text-slate-500">{u.cols.lot}</dt>
              <dd className="text-right">{lot(i)}</dd>
              <dt className="text-slate-500">{u.cols.gmp}</dt>
              <dd className={`text-right ${gmpCls(i.gmp)}`}>{gmp(i)}</dd>
            </dl>
          </li>
        ))}
        {upcomingIpos.length === 0 && <li className="rounded-xl border border-line bg-white p-4 text-center text-slate-500">{u.empty}</li>}
      </ul>

      <div className="hidden overflow-x-auto rounded-xl border border-line bg-white shadow-sm sm:block">
        <table className="w-full min-w-[600px] text-sm">
          <caption className="sr-only">{u.title}</caption>
          <thead className="border-b border-line bg-slate-50 text-left text-ink">
            <tr>
              <th className="px-3 py-2.5 font-semibold">{u.cols.name}</th>
              <th className="px-3 py-2.5 font-semibold">{u.cols.type}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{u.cols.price}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{u.cols.lot}</th>
              <th className="px-3 py-2.5 text-right font-semibold">{u.cols.gmp}</th>
              <th className="px-3 py-2.5 font-semibold">{u.cols.open}</th>
              <th className="px-3 py-2.5 font-semibold">{u.cols.close}</th>
            </tr>
          </thead>
          <tbody>
            {upcomingIpos.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                  {u.empty}
                </td>
              </tr>
            )}
            {upcomingIpos.map((i) => (
              <tr key={i.id} className="border-b border-line last:border-0 hover:bg-slate-50">
                <td className="px-3 py-2.5 font-medium text-ink">{i.name}</td>
                <td className="px-3 py-2.5">
                  <TypePill ipo={i} />
                </td>
                <td className="px-3 py-2.5 text-right">{price(i)}</td>
                <td className="px-3 py-2.5 text-right">{lot(i)}</td>
                <td className={`px-3 py-2.5 text-right ${gmpCls(i.gmp)}`}>{gmp(i)}</td>
                <td className="whitespace-nowrap px-3 py-2.5 font-medium">{fmtDate(i.openDate)}</td>
                <td className="whitespace-nowrap px-3 py-2.5">{fmtDate(i.closeDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdSlot size="728x90" />

      <CautionCard>
        <span aria-hidden="true">⚠️ </span>
        <strong>{u.noteLabel}</strong> {u.note}
      </CautionCard>
    </PageShell>
  );
}
