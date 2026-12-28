import { redirect } from 'next/navigation';
import { currentAdmin } from '@/lib/admin/auth';
import { readFlash } from '@/lib/flash';
import { DEFAULT_LOGO, DEFAULT_SECONDARY_COLOR, getSite, primaryColor } from '@/lib/site';
import { IMAGE_FALLBACK, hexToRgb, url } from '@/lib/text';
import { FontLinks } from '@/components/admin/AuthPage';
import { t } from '@/components/admin/parts';

export default async function Page() {
  if (await currentAdmin()) redirect('/admin');
  const [site, flash] = await Promise.all([getSite(), readFlash()]);
  const title = site.value('website_title', 'Organization Website');
  const primary = primaryColor(site);
  const colors = {
    '--primary-color': primary,
    '--secondary-color': site.value('secondary_color', DEFAULT_SECONDARY_COLOR),
    '--primary-rgb': hexToRgb(primary),
    '--primary-hover': primary,
  };

  return (
    <>
      <head>
        <title>{`${t('login')} - ${title}`}</title>
        <FontLinks />
        <link rel="stylesheet" href="/assets/vendor/bootstrap-icons/font/bootstrap-icons.min.css" />
        <link rel="stylesheet" href="/assets/vendor/bootstrap/bootstrap.rtl.min.css" />
        <link rel="stylesheet" href="/assets/css/style.css" />
        <link rel="stylesheet" href="/assets/css/admin-login.css" />
        <script dangerouslySetInnerHTML={{ __html: IMAGE_FALLBACK }} />
      </head>
      <body style={colors as React.CSSProperties}>
        <div className="bg-shapes">
          <div className="shape-1"></div>
          <div className="shape-2"></div>
        </div>
        <div className="d-flex flex-column align-items-center">
          <div className="login-card">
            <div className="text-center">
              <img src={url(site.value('logo_path', DEFAULT_LOGO).trim())} alt={title} className="login-logo" data-fallback={url(DEFAULT_LOGO)} />
              <h3 className="fw-bold mb-1">{t('login')}</h3>
              <p className="text-secondary small mb-4">{t('portal_access')}</p>
            </div>
            {flash.error ? (
              <div className="alert alert-danger border-0 rounded-4 mb-4 small py-3">
                <i className="bi bi-exclamation-circle me-2"></i>
                {` ${flash.error}`}
              </div>
            ) : null}
            {flash.success ? (
              <div className="alert alert-success border-0 rounded-4 mb-4 small py-3">
                <i className="bi bi-check-circle me-2"></i>
                {` ${flash.success}`}
              </div>
            ) : null}
            <form method="post" action="/admin/authenticate">
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-2 ms-2">{t('username')}</label>
                <div className="input-group">
                  <span className="input-group-text bg-transparent border-end-0 rounded-start-4">
                    <i className="bi bi-person text-primary"></i>
                  </span>
                  <input
                    type="text"
                    name="username"
                    className="form-control border-start-0 rounded-end-4"
                    placeholder={t('username')}
                    defaultValue={flash.old?.username}
                    required
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="small fw-bold text-secondary mb-2 ms-2">{t('password')}</label>
                <div className="input-group">
                  <span className="input-group-text bg-transparent border-end-0 rounded-start-4">
                    <i className="bi bi-lock text-primary"></i>
                  </span>
                  <input type="password" name="password" className="form-control border-start-0 rounded-end-4" placeholder={t('password')} required />
                </div>
              </div>
              <button type="submit" className="btn btn-login w-100 mb-3">
                {`${t('secure_login')} `}
                <i className="bi bi-arrow-left ms-2"></i>
              </button>
            </form>
            <div className="text-center">
              <a href="/admin/login/forgot-password" className="text-secondary small text-decoration-none">
                {t('forgot_password')}
              </a>
            </div>
          </div>
          <a href="/" className="back-to-site">
            <i className="bi bi-arrow-right me-2"></i>
            {` ${t('back_to_site')} `}
          </a>
        </div>
      </body>
    </>
  );
}
