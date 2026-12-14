'use client';

import { useEffect, useRef } from 'react';
import { ADSENSE_CLIENT_ID, AD_SLOTS, isSlotReady } from '@/config/adsense';
import { useLang } from './LanguageProvider';

type Size = '160x600' | '300x600' | '728x90';

const SLOT: Record<Size, string> = {
  '160x600': AD_SLOTS.left160x600,
  '300x600': AD_SLOTS.right300x600,
  '728x90': AD_SLOTS.banner728x90,
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Ready-to-activate AdSense unit. The <ins class="adsbygoogle"> markup is always rendered;
 * `adsbygoogle.push()` only runs once ADSENSE_CLIENT_ID and this unit's slot id are set in src/config/adsense.ts.
 * Fixed dimensions reserve space so ads never cause layout shift (good for Core Web Vitals).
 */
export function AdSlot({ size }: { size: Size }) {
  const { t } = useLang();
  const pushed = useRef(false);
  const ready = isSlotReady(SLOT[size]);

  useEffect(() => {
    if (!ready || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blocked / not ready */
    }
  }, [ready]);

  if (size === '728x90') {
    return (
      <div className="my-5 rounded-xl border border-line bg-white px-2 py-1 text-center">
        <div className="relative mx-auto flex min-h-[90px] w-full max-w-[728px] items-center justify-center">
          {!ready && <span className="text-xs text-slate-500">{t.adBanner}</span>}
          <ins
            className="adsbygoogle absolute inset-0"
            style={{ display: 'block' }}
            data-ad-client={ADSENSE_CLIENT_ID}
            data-ad-slot={SLOT[size]}
            data-ad-format="horizontal"
            data-full-width-responsive="true"
          />
        </div>
      </div>
    );
  }

  const [w, h] = size.split('x').map(Number);
  return (
    <div className="rounded-xl border border-line bg-white p-3 text-center">
      <p className="mb-2 text-[11px] text-slate-500">
        {t.adLabel}
        <br />({size})
      </p>
      <div
        className="relative mx-auto flex max-w-full items-center justify-center overflow-hidden rounded bg-slate-50"
        style={{ width: w, height: h }}
      >
        {!ready && (
          <span className="px-2 text-xs text-slate-400">
            Google AdSense
            <br />
            {size}
          </span>
        )}
        <ins
          className="adsbygoogle absolute inset-0"
          style={{ display: 'inline-block', width: w, height: h }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={SLOT[size]}
        />
      </div>
    </div>
  );
}
