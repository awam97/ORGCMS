import { Fragment } from 'react';
import { pendingSetup, requireAdmin } from '@/lib/admin/auth';
import { otpAuthUri } from '@/lib/admin/two-factor';
import { readFlash } from '@/lib/flash';
import { getSite } from '@/lib/site';
import { url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { PageAlert, t } from '@/components/admin/parts';

export default async function Page() {
  const admin = await requireAdmin();
  const [setup, site] = await Promise.all([pendingSetup(admin), getSite()]);
  const setupSecret = setup?.secret;
  const backupCodes = setup?.backupCodes ?? [];
  const otpauthUri = setup ? otpAuthUri(site.value('website_title', 'Organization'), admin.username, setup.secret) : '';
  const flash = await readFlash();
  return (
    <Panel title={t('security_settings')}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">{t('security_settings')}</h3>
          <p className="text-muted mb-0">{t('two_factor_desc')}</p>
        </div>
      </div>
      <PageAlert type="success" text={flash.success} />
      <PageAlert type="danger" text={flash.error} />
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-5 p-4">
            <h5 className="fw-bold mb-3">{t('two_factor')}</h5>
            <p className="text-muted mb-3">{admin.two_factor_enabled ? t('two_factor_enabled') : t('two_factor_disabled')}</p>
            {admin.two_factor_enabled ? (
              <>
                <form action={url('admin/security/disable')} method="post">
                  <button type="submit" className="btn btn-outline-danger rounded-pill px-4">
                    {t('disable_two_factor')}
                  </button>
                </form>
              </>
            ) : (
              <>
                <form action={url('admin/security/generate')} method="post" className="mb-3">
                  <button type="submit" className="btn btn-primary rounded-pill px-4">
                    {t('generate_two_factor')}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-5 p-4">
            <h5 className="fw-bold mb-3">{t('two_factor_setup')}</h5>
            {setupSecret ? (
              <>
                <div className="alert glass-badge rounded-4">
                  <div className="fw-bold mb-2">{t('manual_secret')}</div>
                  <code className="d-block text-break">{setupSecret}</code>
                  <div className="small mt-2 text-muted">{otpauthUri}</div>
                </div>
                <form action={url('admin/security/enable')} method="post">
                  <label className="form-label fw-bold">{t('two_factor_code')}</label>{' '}
                  <input type="text" name="code" className="form-control rounded-4 mb-3" placeholder="123456" required />{' '}
                  <button type="submit" className="btn btn-primary rounded-pill px-4">
                    {t('confirm_enable')}
                  </button>
                </form>
                {backupCodes.length > 0 ? (
                  <>
                    <div className="mt-4">
                      <h6 className="fw-bold">{t('backup_codes')}</h6>
                      <ul className="small mb-0">
                        {backupCodes.map((code, i1) => (
                          <Fragment key={i1}>
                            <li>
                              <code>{code}</code>
                            </li>
                          </Fragment>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <p className="text-muted mb-0">{t('two_factor_setup_missing')}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
}
