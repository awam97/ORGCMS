import type { NextRequest } from 'next/server';
import { eventPath, hasStarted } from '@/lib/event-calendar';
import { redirectWithFlash } from '@/lib/flash';
import { getLocale, translator } from '@/lib/i18n';
import { findEvent } from '@/lib/public-data';
import { enroll, forbidden, insert } from '@/lib/public-forms';
import { isSameOrigin } from '@/lib/request';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return forbidden();
  const locale = await getLocale();
  const t = translator(locale);
  const event = await findEvent(locale, decodeURIComponent((await params).id));
  if (!event) return new Response('Not found', { status: 404 });

  const { old, ...result } = hasStarted(event)
    ? { success: false, message: t('registration_closed'), old: {} }
    : await enroll({
        request, t,
        bucket: `event_enroll|${event.id}`,
        reason: { required: true, min: 10, max: 2000 },
        save: (row, reason) => insert('event_registrations', { event_id: event.id, ...row, reason }),
      });

  if (request.headers.get('x-requested-with') === 'XMLHttpRequest') return Response.json(result);
  return redirectWithFlash(eventPath(event), result.success ? { success: result.message } : { error: result.message, old });
}
