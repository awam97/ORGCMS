import { icsContent } from '@/lib/event-calendar';
import { getLocale } from '@/lib/i18n';
import { findEvent } from '@/lib/public-data';
import { getSite } from '@/lib/site';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const event = await findEvent(await getLocale(), decodeURIComponent((await params).id));
  if (!event) return new Response('Not found', { status: 404 });
  const name = (event.title ?? '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'event';
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const protocol = request.headers.get('x-forwarded-proto') ?? 'http';
  return new Response(icsContent(event, await getSite(), `${protocol}://${host}`), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="event.ics"; filename*=UTF-8''${encodeURIComponent(name)}.ics`,
    },
  });
}
