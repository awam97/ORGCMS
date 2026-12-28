import { LOCALE_COOKIE } from '@/lib/i18n';

/** Saves the language and returns to the page the visitor came from, on this site only. */
export async function GET(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  let back = '/';
  try {
    const referer = new URL(request.headers.get('referer') ?? '');
    // The path must start with a single slash: "//host" would lead to another site.
    if (referer.host === host && !referer.pathname.startsWith('/lang/')) back = referer.pathname.replace(/^\/+/, '/') + referer.search;
  } catch {
    // No usable referer: go to the homepage.
  }
  const headers = new Headers({ Location: back, 'Cache-Control': 'no-store' });
  if (locale === 'ar' || locale === 'en') headers.set('Set-Cookie', `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`);
  return new Response(null, { status: 302, headers });
}
