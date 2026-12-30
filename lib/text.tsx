import { Fragment } from 'react';
import { decodeHTML } from 'entities';
import sanitizeHtml from 'sanitize-html';

/** Site-relative link; absolute addresses (for example Blob uploads) are kept. */
export function url(path = ''): string {
  return /^https?:\/\//i.test(path) ? path : '/' + path.replace(/^\/+/, '');
}

/** Address of an uploaded picture stored in the database by file name. */
export function upload(folder: string, file: string | null): string {
  return file && /^https?:\/\//i.test(file) ? file : `/uploads/${folder}/${file ?? ''}`;
}

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Database dates are UTC, like the original site's clock. */
export function parseDate(value: string | null): Date {
  const date = new Date(`${(value ?? '').replace(' ', 'T')}Z`);
  return Number.isNaN(date.getTime()) ? new Date(0) : date;
}

const two = (value: number) => String(value).padStart(2, '0');

/** "Dec 28, 2026" */
export function shortDate(value: string | null): string {
  const date = parseDate(value);
  return `${SHORT[date.getUTCMonth()]} ${two(date.getUTCDate())}, ${date.getUTCFullYear()}`;
}

/** "December 28, 2026 - 10:00" */
export function longDateTime(value: string | null): string {
  const date = parseDate(value);
  return `${LONG[date.getUTCMonth()]} ${two(date.getUTCDate())}, ${date.getUTCFullYear()} - ${two(date.getUTCHours())}:${two(date.getUTCMinutes())}`;
}

export function stripTags(html: string | null): string {
  return decodeHTML((html ?? '').replace(/<[^>]*>/g, ''));
}

export function wordLimiter(text: string, limit: number): string {
  if (text.trim() === '') return text;
  const kept = text.match(new RegExp(`^\\s*(?:\\S+\\s*){1,${limit}}`))?.[0] ?? '';
  return kept.trimEnd() + (kept.length === text.length ? '' : '…');
}

export function numberFormat(value: string | number): string {
  return (Number.parseInt(String(value), 10) || 0).toLocaleString('en-US');
}

/** Keeps line breaks typed in the control panel. */
export function Lines({ text }: { text: string }) {
  return text.split(/\r\n|\r|\n/).map((line, index) => (
    <Fragment key={index}>{index > 0 && <br />}{line}</Fragment>
  ));
}

const withClass = ['span', 'p', 'div', 'table', 'thead', 'tbody', 'tr', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'hr'];

/** Rich text from the editor, limited to the tags and attributes the original site allowed. */
export function richText(html: string | null): { __html: string } {
  return {
    __html: sanitizeHtml((html ?? '').trim(), {
      allowedTags: ['a', 'b', 'blockquote', 'br', 'code', 'div', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'li', 'ol', 'p', 'pre', 'span', 'strong', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'u', 'ul'],
      allowedAttributes: {
        ...Object.fromEntries(withClass.map((tag) => [tag, ['class']])),
        a: ['href', 'title', 'target', 'rel'],
        td: ['colspan', 'rowspan'],
        th: ['colspan', 'rowspan', 'scope'],
        img: ['src', 'alt', 'title', 'width', 'height', 'class', 'loading'],
        blockquote: ['cite', 'class'],
      },
      allowedSchemes: ['http', 'https', 'mailto', 'tel'],
      allowedSchemesByTag: { img: ['http', 'https'] },
    }),
  };
}

/** Data for an inline script, safe against closing the script tag. */
export function inlineJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

/** Runs before the page's images load, so a missing picture always gets its stand-in. */
export const IMAGE_FALLBACK = `(function(){var done=new WeakSet();document.addEventListener('error',function(event){var image=event.target;if(image instanceof HTMLImageElement&&image.dataset.fallback&&!done.has(image)){done.add(image);image.removeAttribute('srcset');image.src=image.dataset.fallback;}},true);})();`;

/** "#0d6efd" as "13, 110, 253". */
export function hexToRgb(hex: string): string {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) || 0).join(', ');
}

/** Picture made from the administrator's initials when none was uploaded. */
export function avatar(path: string | null, name: string, color: string, size = ''): string {
  return path ? url(path) : `https://ui-avatars.com/api/?name=${encodeURIComponent(name).replace(/%20/g, '+')}&background=${color.replace('#', '')}&color=fff${size}`;
}
