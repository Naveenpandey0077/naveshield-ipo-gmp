'use client';

import Link from 'next/link';
import { useLang } from './LanguageProvider';

export function Footer() {
  const { t } = useLang();
  const links = [
    { href: '/privacy-policy#sebi', label: t.footer.disclaimer },
    { href: '/privacy-policy', label: t.footer.privacy },
    { href: '/about#contact', label: t.footer.contact },
    { href: '/upcoming-ipo', label: t.footer.upcoming },
    { href: '/past-ipo', label: t.footer.past },
    { href: '/about', label: t.footer.about },
    { href: '/#sebi-advisory', label: t.footer.sebi },
  ];
  return (
    <footer className="mt-8 bg-ink px-4 py-4 text-center text-sm text-slate-300">
      <span>© 2026 NaveShield (ipo.naveshield.com)</span>
      {links.map((l) => (
        <span key={l.label}>
          <span className="mx-2 text-slate-500">|</span>
          <Link href={l.href} className="hover:text-white">
            {l.label}
          </Link>
        </span>
      ))}
    </footer>
  );
}
