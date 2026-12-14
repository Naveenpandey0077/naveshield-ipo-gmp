'use client';

import type { ReactNode } from 'react';
import { AdSlot } from './AdSlot';

/**
 * Responsive 3-column AdSense layout used by every page.
 *  Desktop (≥1200px): [160px sticky ad] [main content] [300px sticky ad + info card]
 *  Mobile/tablet: main content FIRST (calculator + table visible immediately), sidebars stacked below.
 */
export function PageShell({ children, sideCard }: { children: ReactNode; sideCard: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-5 px-4 py-5 xl:grid-cols-[160px_minmax(0,1fr)_300px]">
      <main id="main" className="min-w-0 xl:order-2">
        {children}
      </main>
      <aside className="xl:order-1" aria-label="Advertisement">
        <div className="xl:sticky xl:top-4">
          <AdSlot size="160x600" />
        </div>
      </aside>
      <aside className="xl:order-3" aria-label="Sidebar">
        <div className="space-y-4 xl:sticky xl:top-4">
          <AdSlot size="300x600" />
          <div className="rounded-xl border border-line bg-white p-3 text-sm">{sideCard}</div>
        </div>
      </aside>
    </div>
  );
}

export function PageHeading({ title, subtitle, live = false }: { title: string; subtitle: string; live?: boolean }) {
  return (
    <div className="mb-4">
      <h1 className="flex items-center gap-2 text-xl font-bold text-ink sm:text-2xl">
        {live && (
          <span className="relative flex h-3 w-3" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-light opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-gain" />
          </span>
        )}
        {title}
      </h1>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
    </div>
  );
}

export function Card({ children, className = '', id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`rounded-xl border border-line bg-white p-4 shadow-sm ${className}`}>
      {children}
    </section>
  );
}

/** Soft yellow SEBI / disclaimer card (#FEFCE8 bg, #FACC15 border). */
export function CautionCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border-2 border-caution-border bg-caution-bg p-4 text-sm leading-relaxed text-slate-800 ${className}`}>{children}</div>;
}
