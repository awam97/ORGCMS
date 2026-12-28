import { createHash } from 'node:crypto';
import type { PublicEvent } from './public-data';
import type { Site } from './site';
import { parseDate, stripTags } from './text';

export const eventPath = (event: PublicEvent) => `/events/${event.id}`;
export const icsPath = (event: PublicEvent) => `/events/ical/${event.id}`;

export function hasStarted(event: PublicEvent): boolean {
  return parseDate(event.event_date).getTime() <= Date.now();
}

function details(event: PublicEvent) {
  const start = parseDate(event.event_date);
  const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  return {
    title: (event.title ?? '').trim(),
    location: (event.location ?? '').trim(),
    text: stripTags(event.details).trim(),
    start: stamp(start),
    end: stamp(new Date(start.getTime() + 60 * 60 * 1000)),
    now: stamp(new Date()),
  };
}

export function googleCalendarUrl(event: PublicEvent): string {
  const { title, location, text, start, end } = details(event);
  const encode = encodeURIComponent;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encode(title)}&dates=${start}/${end}&details=${encode(text)}&location=${encode(location)}&sf=true&output=xml`;
}

export function icsContent(event: PublicEvent, site: Site, origin: string): string {
  const { title, location, text, start, end, now } = details(event);
  const domain = site.value('email', 'info@example.org').split('@').at(-1) || 'example.org';
  const uid = createHash('sha1').update(`${event.id}|${event.event_date}`).digest('hex');
  const escape = (value: string) => value.replace(/[\\;,]/g, '\\$&').replace(/\r\n|\r|\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${site.value('website_title', 'Organization').replace(/[^A-Za-z0-9 -]/g, '')}//Events//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}@${domain}`,
    `DTSTAMP:${now}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escape(title)}`,
    `DESCRIPTION:${escape(text)}`,
    `LOCATION:${escape(location)}`,
    `URL:${escape(origin + eventPath(event))}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
