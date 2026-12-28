import { headers } from 'next/headers';

/** One-time message shown after a form is sent, with the typed values when it has to be corrected. */
export type Flash = { success?: string; error?: string; old?: Record<string, string> };

export const FLASH_COOKIE = 'orgcms_flash';
/** Set by the middleware, which also removes the cookie so the message shows once. */
export const FLASH_HEADER = 'x-orgcms-flash';
const MAX_COOKIE = 3500;

const encode = (flash: Flash) => Buffer.from(JSON.stringify(flash)).toString('base64url');

export async function readFlash(): Promise<Flash> {
  const raw = (await headers()).get(FLASH_HEADER);
  if (!raw) return {};
  try {
    return JSON.parse(Buffer.from(raw, 'base64url').toString()) as Flash;
  } catch {
    return {};
  }
}

export function redirectWithFlash(path: string, flash: Flash): Response {
  const old = { ...flash.old };
  let value = encode({ ...flash, old });
  // Browsers drop cookies over 4 KB: give up the longest answers first so the message still arrives.
  while (value.length > MAX_COOKIE && Object.keys(old).length > 0) {
    const longest = Object.keys(old).reduce((a, b) => (old[a].length >= old[b].length ? a : b));
    delete old[longest];
    value = encode({ ...flash, old });
  }
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return new Response(null, {
    status: 303,
    headers: { Location: path, 'Set-Cookie': `${FLASH_COOKIE}=${value}; Path=/; Max-Age=120; HttpOnly; SameSite=Lax${secure}` },
  });
}
