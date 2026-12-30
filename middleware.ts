import { NextRequest, NextResponse } from 'next/server';
import { cachedAddress, isCachedPage, isInternalAddress } from '@/lib/cached-pages';
import { FLASH_COOKIE, FLASH_HEADER } from '@/lib/flash';
import { LOCALE_COOKIE, chosenLocale } from '@/lib/i18n';
import { PATH_HEADER } from '@/lib/request';
import { SESSION_COOKIE, verifyToken } from '@/lib/session';

/** Forms post to the page's own address, as on the original site. */
const FORM_HANDLERS: Record<string, string> = { '/contact': '/api/forms/contact', '/join': '/api/forms/join' };

/** Control panel pages that open without signing in. The two-factor page checks its own cookie. */
const SIGN_IN_PAGES = /^\/admin\/(login(\/2fa|\/forgot-password)?|reset-password\/[^/]+)$/;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // API routes check who is asking themselves: the actions read the account from the database.
  if (pathname.startsWith('/api/')) return NextResponse.next();

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (request.method === 'POST') return NextResponse.rewrite(new URL(`/api${pathname}`, request.url));
    if (!SIGN_IN_PAGES.test(pathname) && !(await verifyToken('session', request.cookies.get(SESSION_COOKIE)?.value))) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  if (request.method === 'POST' && FORM_HANDLERS[pathname]) {
    return NextResponse.rewrite(new URL(FORM_HANDLERS[pathname], request.url));
  }

  if (isInternalAddress(pathname)) return NextResponse.rewrite(new URL('/missing/page', request.url));
  if ((request.method === 'GET' || request.method === 'HEAD') && isCachedPage(pathname) && !request.cookies.has(SESSION_COOKIE) && !request.cookies.has(FLASH_COOKIE)) {
    return NextResponse.rewrite(new URL(cachedAddress(chosenLocale(request.cookies.get(LOCALE_COOKIE)?.value), pathname), request.url));
  }

  const headers = new Headers(request.headers);
  headers.set(PATH_HEADER, pathname);
  headers.delete(FLASH_HEADER);
  const flash = request.method === 'GET' ? request.cookies.get(FLASH_COOKIE)?.value : undefined;
  if (flash) headers.set(FLASH_HEADER, flash);
  const response = NextResponse.next({ request: { headers } });
  if (flash) response.cookies.delete(FLASH_COOKIE);
  return response;
}

export const config = { matcher: ['/((?!_next/|assets/|uploads/|favicon.ico).*)'] };
