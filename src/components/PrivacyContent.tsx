'use client';

import Link from 'next/link';
import { AdSlot } from './AdSlot';
import { useLang } from './LanguageProvider';
import { Card, PageHeading, PageShell } from './PageShell';

/** Page 4 — Privacy Policy & Disclaimer (/privacy-policy). No header tab is highlighted here. */
export function PrivacyContent() {
  const { t } = useLang();
  const pp = t.privacy;
  return (
    <PageShell
      sideCard={
        <>
          <p className="font-semibold text-ink">{pp.sideTitle}</p>
          <p className="mt-1 text-slate-600">ipo.naveshield.com</p>
        </>
      }
    >
      <nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-500">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="text-brand hover:underline">
              {pp.breadcrumbHome}
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page">{pp.breadcrumb}</li>
        </ol>
      </nav>
      <PageHeading title={pp.title} subtitle={pp.subtitle} />
      <div className="space-y-4">
        {pp.sections.map((s) => (
          <Card key={s.id} id={s.id}>
            <h2 className="mb-2 text-lg font-bold text-ink">{s.title}</h2>
            {s.body.map((para, i) => (
              <p key={i} className="mt-1.5 text-sm leading-relaxed text-slate-700 first:mt-0">
                {para}
              </p>
            ))}
          </Card>
        ))}
      </div>
      <AdSlot size="728x90" />
    </PageShell>
  );
}
