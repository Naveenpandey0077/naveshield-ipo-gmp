'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogoIcon } from './Logo';
import { LiveClock } from './LiveClock';
import { useLang } from './LanguageProvider';

const NAV = [
  { href: '/', key: 'today' },
  { href: '/upcoming-ipo', key: 'upcoming' },
  { href: '/past-ipo', key: 'past' },
  { href: '/about', key: 'about' },
] as const;

export function Header() {
  const { t, toggle, lang } = useLang();
  const raw = usePathname() || '/';
  const path = raw.length > 1 ? raw.replace(/\/$/, '') : raw;
  // Only these four routes highlight a tab. /privacy-policy (and anything else) highlights NONE.
  const active = NAV.find((n) => n.href === path)?.href;

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-2 lg:h-[64px] lg:flex-nowrap lg:py-0">
        <Link href="/" className="flex items-center gap-2.5" aria-label="NaveShield home">
          <LogoIcon />
          <span className="leading-tight">
            <span className="block text-xl font-bold text-ink">NaveShield</span>
            <span className="block text-[11px] text-slate-500">{t.tagline}</span>
          </span>
        </Link>

        <nav aria-label="Main" className="order-3 w-full lg:order-none lg:w-auto lg:self-stretch">
          <ul className="flex h-full overflow-hidden rounded-lg border border-line lg:rounded-none lg:border-0">
            {NAV.map((n) => {
              const isActive = active === n.href;
              return (
                <li key={n.href} className="flex flex-1 lg:flex-none">
                  <Link
                    href={n.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center justify-center whitespace-nowrap px-2 py-2.5 text-xs sm:px-5 sm:text-sm font-medium transition-colors lg:py-0 ${
                      isActive ? 'bg-brand text-white' : 'text-slate-700 hover:bg-slate-100 hover:text-brand'
                    }`}
                  >
                    {t.nav[n.key]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LiveClock />
          <button
            type="button"
            onClick={toggle}
            aria-label={lang === 'hi' ? 'Switch to English' : 'हिन्दी में बदलें'}
            className="whitespace-nowrap rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-brand hover:text-brand sm:text-sm"
          >
            {t.langButton}
          </button>
        </div>
      </div>
    </header>
  );
}
