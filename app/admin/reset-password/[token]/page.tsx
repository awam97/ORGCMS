import type { Metadata } from 'next';
import { redirectNotFound } from '@/lib/admin/redirect';
import { openReset } from '@/lib/admin/reset';
import { readFlash } from '@/lib/flash';
import AuthPage from '@/components/admin/AuthPage';
import { t } from '@/components/admin/parts';

// The address holds the reset key, so it is not passed on to the sites that serve the fonts.
export const metadata: Metadata = { referrer: 'same-origin' };

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [reset, flash] = await Promise.all([openReset(token), readFlash()]);
  if (!reset) redirectNotFound('login/forgot-password', 'reset_token_invalid');
  return (
    <AuthPage title={t('reset_password')} icon="bi-shield-lock" hint={reset.email} flash={flash}>
      <form action="/admin/reset-password" method="post">
        <input type="hidden" name="token" value={token} />
        <div className="mb-3">
          <label className="form-label fw-semibold">{t('new_password')}</label>
          <input type="password" name="password" className="form-control form-control-lg rounded-4" required />
        </div>
        <div className="mb-4">
          <label className="form-label fw-semibold">{t('confirm_password')}</label>
          <input type="password" name="password_confirm" className="form-control form-control-lg rounded-4" required />
        </div>
        <button type="submit" className="btn btn-danger w-100 rounded-pill py-3 fw-bold">
          {t('reset_password_action')}
        </button>
      </form>
    </AuthPage>
  );
}
