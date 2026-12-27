// First visit in the right language: the saved choice (cookie) wins, otherwise the browser's language.
// Addresses without a prefix stay English; Korean pages live under /ko. An explicit /ko address is never changed.
import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  if (request.nextUrl.locale !== 'en') return NextResponse.next();
  const saved = request.cookies.get('NEXT_LOCALE')?.value;
  const browser = (request.headers.get('accept-language') || '').trim().toLowerCase();
  const wanted = saved || (browser.startsWith('ko') ? 'ko' : 'en');
  if (wanted !== 'ko') return NextResponse.next();
  const url = request.nextUrl.clone();
  url.locale = 'ko';
  return NextResponse.redirect(url);
}

// Pages only: not Next's own files, not files with an extension.
export const config = { matcher: ['/', '/((?!_next|api|.*\\..*).*)'] };
