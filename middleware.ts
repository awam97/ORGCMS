import { NextRequest, NextResponse } from 'next/server';
import { FLASH_COOKIE, FLASH_HEADER } from '@/lib/flash';
import { PATH_HEADER } from '@/lib/request';
import { SESSION_COOKIE, verifyToken } from '@/lib/session';

/** Forms post to the page's own address, as on the original site. */
const FORM_HANDLERS: Record<string, string> = { '/contact': '/api/forms/contact', '/join': '/api/forms/join' };

/** API routes that work without signing in. Every other one belongs to the control panel. */
const PUBLIC_API = /^\/api\/(auth|forms)\//;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/api' || pathname.startsWith('/api/')) {
    if (PUBLIC_API.test(pathname) || (await verifyToken('session', request.cookies.get(SESSION_COOKIE)?.value))) return NextResponse.next();
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login' || (await verifyToken('session', request.cookies.get(SESSION_COOKIE)?.value))) return NextResponse.next();
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  if (request.method === 'POST' && FORM_HANDLERS[pathname]) {
    return NextResponse.rewrite(new URL(FORM_HANDLERS[pathname], request.url));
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
