import type { Site } from '@/lib/site';
import { t } from './parts';

/** The button for the test message belongs to this form, which stands outside the settings form. */
export const MAIL_TEST_FORM = 'mailTestForm';

type Props = { settings: Site; old?: Record<string, string>; hasPassword: boolean; testAddress: string };

export default function MailTab({ settings, old = {}, hasPassword, testAddress }: Props) {
  const field = (key: string, fallback = '') => ({
    id: key,
    name: `settings[mail][${key}]`,
    className: 'form-control rounded-4 p-3',
    dir: 'ltr',
    defaultValue: (old[`settings[mail][${key}]`] ?? settings.value(key)) || fallback,
  });
  const label = 'form-label fw-bold small';
  const hint = 'text-muted d-block mt-2';
  return (
    <div className="tab-pane fade" id="mail">
      <div className="card border-0 shadow-sm rounded-5 p-4 mb-4">
        <h5 className="fw-bold mb-4">{t('mail_settings')}</h5>
        <div className="alert glass-badge border-0 rounded-4 mb-4 p-3">
          <i className="bi bi-info-circle me-2"></i>
          {` ${t('mail_settings_desc')}`}
        </div>
        <div className="row g-3">
          <div className="col-md-8">
            <label className={label} htmlFor="mail_host">{t('mail_host')}</label>
            <input type="text" {...field('mail_host')} placeholder="mail.example.org" autoComplete="off" />
          </div>
          <div className="col-md-4">
            <label className={label} htmlFor="mail_port">{t('mail_port')}</label>
            <input type="number" min={1} max={65535} {...field('mail_port', '587')} />
            <small className={hint}>{t('mail_port_desc')}</small>
          </div>
          <div className="col-md-6">
            <label className={label} htmlFor="mail_user">{t('mail_user')}</label>
            <input type="text" {...field('mail_user')} placeholder="info@example.org" autoComplete="off" />
          </div>
          <div className="col-md-6">
            <label className={label} htmlFor="mail_password">{t('mail_password')}</label>
            <input type="password" {...field('mail_password')} defaultValue="" placeholder={hasPassword ? '••••••••' : ''} autoComplete="new-password" />
            <small className={hint}>{t(hasPassword ? 'mail_password_saved' : 'mail_password_desc')}</small>
          </div>
          <div className="col-md-12">
            <label className={label} htmlFor="mail_from">{t('mail_from')}</label>
            <input type="email" {...field('mail_from')} placeholder="info@example.org" autoComplete="off" />
            <small className={hint}>{t('mail_from_desc')}</small>
          </div>
          <div className="col-md-12 border-top pt-4 mt-4">
            <button type="submit" form={MAIL_TEST_FORM} className="btn btn-outline-primary rounded-pill px-4">
              <i className="bi bi-send me-2"></i>
              {t('mail_test')}
            </button>
            <small className={hint}>
              {t('mail_test_desc')} <span dir="ltr">{testAddress}</span>
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}
