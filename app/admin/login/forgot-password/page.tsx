import { readFlash } from '@/lib/flash';
import AuthPage from '@/components/admin/AuthPage';
import { t } from '@/components/admin/parts';

export default async function Page() {
  const flash = await readFlash();
  return (
    <AuthPage title={t('forgot_password')} icon="bi-key" hint={t('reset_password_hint')} flash={flash}>
      <form action="/admin/login/send-reset-link" method="post">
        <div className="mb-3">
          <label className="form-label fw-semibold">{t('admin_email')}</label>
          <input type="email" name="email" className="form-control form-control-lg rounded-4" defaultValue={flash.old?.email} required />
        </div>
        <button type="submit" className="btn btn-danger w-100 rounded-pill py-3 fw-bold">
          {t('send_reset_link')}
        </button>
      </form>
      <div className="text-center mt-4">
        <a href="/admin/login" className="text-decoration-none text-secondary">
          {t('back_to_login')}
        </a>
      </div>
    </AuthPage>
  );
}
