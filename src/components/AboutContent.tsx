'use client';

import { CONTACT_EMAIL } from '@/data/ipoData';
import { AdSlot } from './AdSlot';
import { useLang } from './LanguageProvider';
import { Card, CautionCard, PageHeading, PageShell } from './PageShell';

/** Page 3 — About (/about). */
export function AboutContent() {
  const { t } = useLang();
  const a = t.about;
  return (
    <PageShell
      sideCard={
        <>
          <p className="font-semibold text-ink">{a.sideTitle}</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="mt-1 block text-slate-600 hover:text-brand">
            {CONTACT_EMAIL}
          </a>
        </>
      }
    >
      <PageHeading title={a.title} subtitle={a.subtitle} />
      <div className="space-y-4">
        <Card>
          <h2 className="mb-2 text-lg font-bold text-ink">{a.missionTitle}</h2>
          <p className="text-sm leading-relaxed text-slate-700">{a.mission}</p>
        </Card>

        <Card>
          <h2 className="mb-3 text-lg font-bold text-ink">{a.whatTitle}</h2>
          <ul className="space-y-2 text-sm text-slate-700">
            {a.what.map(([title, body]) => (
              <li key={title} className="flex gap-2">
                <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 flex-none" aria-hidden="true">
                  <circle cx="12" cy="12" r="11" fill="#16A34A" />
                  <path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>
                  <strong className="text-ink">{title}</strong> {body}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="mb-3 text-lg font-bold text-ink">{a.disclaimerTitle}</h2>
          <CautionCard>{a.disclaimer}</CautionCard>
        </Card>

        <Card id="contact">
          <p className="text-sm text-slate-700">
            <strong className="text-ink">{a.contactTitle}</strong> {a.contact}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-brand hover:underline">
              {CONTACT_EMAIL}
            </a>
          </p>
        </Card>
      </div>
      <AdSlot size="728x90" />
    </PageShell>
  );
}
