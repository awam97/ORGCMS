import type { NextRequest } from 'next/server';
import { randomBytes } from 'node:crypto';
import { redirectWithFlash } from '../flash';
import { translator } from '../i18n';
import { attemptsReached, clearAttempts, clientIp, sqlNow, tooManyAttempts } from '../request';
import { PENDING_COOKIE, PENDING_SECONDS, SESSION_COOKIE, SESSION_SECONDS, SETUP_COOKIE, sessionsConfigured, signToken } from '../session';
import { getSite } from '../site';
import { auditor } from './audit';
import { currentAdmin, pendingAdmin, tokenSubject } from './auth';
import { first, insert, pool, update, type Row } from './db';
import { previousPage, type Form } from './form';
import { sendMail } from './mail';
import { hashPassword, verifyPassword } from './passwords';
import { openReset, resetTokenHash } from './reset';
import { useBackupCode, verifyCode } from './two-factor';
import { isEmail, isText } from './validate';

type AuthAction = (request: NextRequest, form: Form) => Promise<Response>;

const t = translator('ar');
const LOGIN_TRIES = 5;
const LOCK_SECONDS = 900;
const TWO_FACTOR_PAGE = '/admin/login/2fa';

const cookie = (name: string, value: string, seconds: number) =>
  `${name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;

function go(path: string, ...setCookies: string[]): Response {
  const headers = new Headers({ Location: path });
  setCookies.forEach((value) => headers.append('Set-Cookie', value));
  return new Response(null, { status: 303, headers });
}

async function signIn(request: NextRequest, admin: Row): Promise<Response> {
  await auditor(request, admin)('login_success', 'admin', admin.id);
  return go('/admin', cookie(SESSION_COOKIE, await signToken('session', tokenSubject(admin), SESSION_SECONDS), SESSION_SECONDS), cookie(PENDING_COOKIE, '', 0));
}

const authenticate: AuthAction = async (request, form) => {
  const username = form.text('username');
  const password = form.raw('password');
  const failed = (message: string, keep = true) => redirectWithFlash('/admin/login', { error: t(message), old: keep ? { username } : {} });
  if (!sessionsConfigured()) {
    console.error('Nobody can sign in: SESSION_SECRET needs at least 32 characters');
    return failed('invalid_login');
  }
  const bucket = `login|${username.toLowerCase()}|${clientIp(request.headers)}`;
  if (attemptsReached(bucket, LOGIN_TRIES)) return failed('login_throttled');
  if (!isText(username, 3, 60) || !isText(password, 8, 255)) return failed('invalid_login_data');

  const user = await first("SELECT * FROM users WHERE username = ? AND role = 'admin'", [username]);
  if (!user || !(await verifyPassword(password, String(user.password)))) {
    tooManyAttempts(bucket, LOGIN_TRIES, LOCK_SECONDS);
    return failed('invalid_login', false);
  }
  clearAttempts(bucket);
  if (!user.two_factor_enabled) return signIn(request, user);
  return go(TWO_FACTOR_PAGE, cookie(PENDING_COOKIE, await signToken('pending', tokenSubject(user), PENDING_SECONDS), PENDING_SECONDS));
};

const confirmCode: AuthAction = async (request, form) => {
  const admin = await pendingAdmin();
  if (!admin) return go('/admin/login');
  const bucket = `2fa|${admin.id}`;
  if (tooManyAttempts(bucket, LOGIN_TRIES, LOCK_SECONDS)) return redirectWithFlash('/admin/login', { error: t('login_throttled') });

  const code = form.text('code');
  if (!verifyCode(String(admin.two_factor_secret ?? ''), code)) {
    const remaining = await useBackupCode(admin.backup_codes, code);
    if (remaining === null) return redirectWithFlash(TWO_FACTOR_PAGE, { error: t('two_factor_invalid_code') });
    await update('users', admin.id, { backup_codes: remaining });
  }
  clearAttempts(bucket);
  return signIn(request, admin);
};

const logout: AuthAction = async (request) => {
  const admin = await currentAdmin();
  if (admin) await auditor(request, admin)('logout', 'admin', admin.id);
  return go('/admin/login', cookie(SESSION_COOKIE, '', 0), cookie(SETUP_COOKIE, '', 0));
};

const FORGOT_PAGE = '/admin/login/forgot-password';

/**
 * The answer is the same whether or not the address belongs to an administrator. The original showed the reset link
 * on the page when the e-mail could not be sent, which let any visitor who knew an address take the account over.
 */
const sendResetLink: AuthAction = async (request, form) => {
  const email = form.text('email');
  if (!isEmail(email)) return redirectWithFlash(FORGOT_PAGE, { error: t('invalid_reset_request'), old: { email } });
  const answer = redirectWithFlash(FORGOT_PAGE, { success: t('reset_email_sent') });
  if (tooManyAttempts(`reset|${clientIp(request.headers)}`, 5, LOCK_SECONDS)) return answer;
  const user = await first("SELECT email FROM users WHERE email = ? AND role = 'admin'", [email]);
  if (!user) return answer;
  // The address comes from the settings of the deployment: the one in the request can be forged.
  const siteUrl = process.env.SITE_URL?.replace(/\/+$/, '');
  if (!siteUrl) {
    console.error('Password reset not sent: SITE_URL is not set');
    return answer;
  }
  const token = randomBytes(32).toString('hex');
  await insert('password_resets', {
    email: user.email,
    token_hash: resetTokenHash(token),
    expires_at: new Date(Date.now() + 3_600_000).toISOString().slice(0, 19).replace('T', ' '),
    ip_address: clientIp(request.headers),
    user_agent: (request.headers.get('user-agent') ?? '').slice(0, 255),
    created_at: sqlNow(),
  });
  const site = await getSite();
  await sendMail(
    user.email,
    t('reset_password_subject'),
    `${t('reset_password_email_body')}\n\n${siteUrl}/admin/reset-password/${token}`,
    site.value('website_title', 'Organization'),
  );
  return answer;
};

const resetPassword: AuthAction = async (request, form) => {
  const password = form.raw('password');
  if (!isText(password, 8, 255) || password !== form.raw('password_confirm')) {
    return redirectWithFlash(previousPage(request, FORGOT_PAGE), { error: t('invalid_reset_request') });
  }
  const invalid = () => redirectWithFlash(FORGOT_PAGE, { error: t('reset_token_invalid') });
  const reset = await openReset(form.text('token'));
  const user = reset && (await first("SELECT * FROM users WHERE email = ? AND role = 'admin'", [reset.email]));
  if (!reset || !user) return invalid();
  await update('users', user.id, { password: await hashPassword(password), updated_at: sqlNow() });
  await pool().query('UPDATE password_resets SET used_at = ? WHERE email = ? AND used_at IS NULL', [sqlNow(), user.email]);
  await auditor(request, null)('password_reset', 'admin', user.id, { email: user.email });
  return redirectWithFlash('/admin/login', { success: t('reset_password_success') });
};

/** Forms that work without being signed in. */
export const authActions: Record<string, AuthAction> = {
  authenticate,
  'login/2fa': confirmCode,
  'login/logout': logout,
  'login/send-reset-link': sendResetLink,
  'reset-password': resetPassword,
};
