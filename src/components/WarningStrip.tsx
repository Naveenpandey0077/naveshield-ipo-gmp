'use client';

import { useLang } from './LanguageProvider';

/** Full-width dark SEBI warning bar right below the header (every page). */
export function WarningStrip() {
  const { t } = useLang();
  return (
    <div role="note" className="border-b-2 border-brand bg-ink px-4 py-2.5 text-center text-sm font-semibold text-white">
      <span aria-hidden="true">⚠️ </span>
      <span className="text-amber-400">{t.warningLabel}</span> {t.warningText}
    </div>
  );
}
