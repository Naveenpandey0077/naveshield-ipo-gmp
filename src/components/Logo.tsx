/** NaveShield logo: emerald upward chart inside a shield (inline SVG, zero network requests). */
export function LogoIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ns-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#10B981" />
          <stop offset="1" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <path d="M32 3 7 12v18c0 15.5 10.6 27.4 25 31 14.4-3.6 25-15.5 25-31V12L32 3z" fill="url(#ns-g)" />
      <path d="M32 9 13 16v14c0 12 8 21.5 19 24.6C43 51.5 51 42 51 30V16L32 9z" fill="#fff" opacity=".14" />
      <path d="M17 41l9-10 7 6 12-14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M38 23h7v7" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
