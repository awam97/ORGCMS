import { isCachedPage } from '@/lib/cached-pages';
import { findEvent, findNews, findProject } from '@/lib/public-data';
import { clientIp, isSameOrigin } from '@/lib/request';
import { recordVisit } from '@/lib/visits';

const FIND = { news: findNews, projects: findProject, events: findEvent };

/** Only pages that exist are counted, as when the page itself recorded the visit. */
async function exists(path: string): Promise<boolean> {
  if (!isCachedPage(path)) return false;
  const [, section, name] = path.split('/');
  try {
    return !name || Boolean(await FIND[section as keyof typeof FIND]('ar', decodeURIComponent(name)));
  } catch (error) {
    if (error instanceof URIError) return false;
    throw error;
  }
}

/** Counts a visit to a cached page, reported by the visitor's browser (public/assets/js/visit.js). */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response('Forbidden', { status: 403 });
  const path = (await request.text()).slice(0, 2000);
  if (await exists(path)) await recordVisit(path, clientIp(request.headers), request.headers.get('user-agent') ?? '');
  return new Response(null, { status: 204 });
}
