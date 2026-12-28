import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';
import nodemailer from 'nodemailer';
import { translator } from '../i18n';
import { sessionsConfigured } from '../session';
import type { Site } from '../site';
import { first } from './db';
import type { Form } from './form';
import { isEmail } from './validate';

const t = translator('ar');

/** Kept apart from the other settings: `getSite` leaves it out, and no page ever shows it. */
export const MAIL_PASSWORD = 'mail_password';

/** Only this site's SESSION_SECRET opens the stored password, so a copy of the database does not reveal it. */
const key = () => Buffer.from(hkdfSync('sha256', process.env.SESSION_SECRET ?? '', '', 'orgcms mail password', 32));

function encrypt(text: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return ['v1', iv.toString('base64url'), cipher.getAuthTag().toString('base64url'), data.toString('base64url')].join('.');
}

/** Null when it was stored with another SESSION_SECRET or was changed. */
function decrypt(stored: string): string | null {
  const [version, iv, tag, data] = stored.split('.');
  if (version !== 'v1' || !iv || !tag || !data) return null;
  try {
    const decipher = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64url'), { authTagLength: 16 });
    decipher.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([decipher.update(Buffer.from(data, 'base64url')), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}

const storedPassword = async () => String((await first('SELECT "value" FROM settings WHERE "key" = ?', [MAIL_PASSWORD]))?.value ?? '');

export const hasMailPassword = async () => (await storedPassword()) !== '';

/**
 * Checks the e-mail part of the settings form. `password` is the value to store, or undefined to keep the present one.
 * The password must be typed again when the server or the username changes, so that it is never sent to another server.
 */
export async function readMailForm(form: Form, site: Site): Promise<{ error?: string; password?: string }> {
  const typed = (name: string) => form.text(`settings[mail][${name}]`);
  const [host, user, from] = [typed('mail_host'), typed('mail_user'), typed('mail_from')];
  const password = form.raw(`settings[mail][${MAIL_PASSWORD}]`);
  if (!host || !user) return host && !isEmail(from) ? { error: t('mail_from_needed') } : { password: '' };
  if (!isEmail(from || user)) return { error: t('mail_from_needed') };
  if (password.length > 255) return { error: t('invalid_input') };
  if (password) return sessionsConfigured() ? { password: encrypt(password) } : { error: t('error_saving') };
  const moved = host !== site.value('mail_host') || user !== site.value('mail_user');
  return moved || !(await hasMailPassword()) ? { error: t('mail_password_needed') } : {};
}

export type MailProblem = 'mail_not_set' | 'mail_password_needed' | 'mail_login_refused' | 'mail_unreachable' | 'mail_not_sent';

const PROBLEMS: Record<string, MailProblem> = {
  EAUTH: 'mail_login_refused',
  ECONNECTION: 'mail_unreachable',
  ESOCKET: 'mail_unreachable',
  ETIMEDOUT: 'mail_unreachable',
  EDNS: 'mail_unreachable',
  ETLS: 'mail_unreachable',
};

/** Sends a plain text e-mail through the mail server in the control panel's settings. Returns what went wrong, or null. */
export async function sendMail(site: Site, to: string, subject: string, text: string): Promise<MailProblem | null> {
  const [host, user] = [site.value('mail_host'), site.value('mail_user')];
  const address = site.value('mail_from') || user;
  if (!host || !address) {
    console.error('E-mail not sent: no mail server in the settings');
    return 'mail_not_set';
  }
  const pass = user ? decrypt(await storedPassword()) : null;
  if (user && pass === null) {
    console.error('E-mail not sent: the mail password is missing or was saved with another SESSION_SECRET');
    return 'mail_password_needed';
  }
  const port = Number(site.value('mail_port') || 587);
  try {
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: true,
      auth: user ? { user, pass: pass ?? '' } : undefined,
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000,
    });
    await transport.sendMail({ from: { name: site.value('website_title', 'Organization'), address }, to, subject, text });
    return null;
  } catch (error) {
    const { code = '', message = '' } = error as { code?: string; message?: string };
    console.error('E-mail not sent', code, message);
    return PROBLEMS[code] ?? 'mail_not_sent';
  }
}
