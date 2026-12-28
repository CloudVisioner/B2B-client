import React from 'react';

/** Countries with a flag file in public/flags (3:2 SVG). */
const CODES: Record<string, string> = {
  'south korea': 'kr', 'united states': 'us', china: 'cn', france: 'fr', germany: 'de', india: 'in', japan: 'jp', 'united kingdom': 'gb',
};

/** Code of a country name, or of a saved emoji flag (two "regional indicator" letters). '' when there is no file. */
export function flagCode(value?: string | null): string {
  const text = (value || '').trim();
  const code = /^\p{Regional_Indicator}{2}$/u.test(text)
    ? Array.from(text, (c) => String.fromCharCode(c.codePointAt(0)! - 0x1f1e6 + 97)).join('')
    : CODES[text.toLowerCase()] || '';
  return Object.values(CODES).includes(code) ? code : '';
}

/** 24x16 flag with a thin border, so white parts show on white. Decorative: the country is written next to it. */
export default function Flag({ code, className = '' }: { code: string; className?: string }) {
  if (!code) return null;
  return <img translate="no" src={`/flags/${code}.svg`} alt="" width={24} height={16} className={`notranslate inline-block h-4 w-6 shrink-0 rounded-[2px] ring-1 ring-black/15 dark:ring-white/25 ${className}`} />;
}
