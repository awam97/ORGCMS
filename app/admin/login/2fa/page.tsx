import { redirect } from 'next/navigation';
import { pendingAdmin } from '@/lib/admin/auth';
import { readFlash } from '@/lib/flash';
import AuthPage from '@/components/admin/AuthPage';
import { t } from '@/components/admin/parts';

export default async function Page() {
  const [admin, flash] = await Promise.all([pendingAdmin(), readFlash()]);
  if (!admin) redirect('/admin/login');
  return (
    <AuthPage title={t('two_factor_login')} icon="bi-shield-lock" hint={String(admin.username)} flash={flash} twoFactor>
      <form action="/admin/login/2fa" method="post">
        <div className="mb-3">
          <label className="form-label fw-semibold">{t('two_factor_code')}</label>
          {/* Backup codes are longer than the six digits of the app. */}
          <input type="text" name="code" autoComplete="one-time-code" className="form-control form-control-lg rounded-4" maxLength={19} placeholder="123456" required />
        </div>
        <button type="submit" className="btn btn-danger w-100 rounded-pill py-3 fw-bold">
          {t('verify_code')}
        </button>
      </form>
    </AuthPage>
  );
}
