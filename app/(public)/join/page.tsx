import Frontend from '@/components/site/Frontend';
import { readFlash } from '@/lib/flash';
import { getLocale, translator } from '@/lib/i18n';

export default async function JoinPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = await getLocale(params);
  const t = translator(locale);
  const flash = await readFlash();
  const old = flash.old ?? {};

  return (
    <Frontend locale={locale} title={t('join')} flash={flash}>
      <div className="page-header py-5 mb-5 position-relative overflow-hidden bg-main-gradient text-white">
        <div className="container py-5 text-center position-relative" style={{ zIndex: 2 }}>
          <h1 className="display-4 fw-bold mb-3">{t('join_title')}</h1>
          <p className="text-white-50 fs-5 mx-auto mb-0" style={{ maxWidth: "700px" }}>{t('join_subtitle')}</p>
        </div>
        <div className="position-absolute top-50 start-50 translate-middle text-white opacity-10" style={{ zIndex: 1, fontSize: "20rem" }}>
          <i className="bi bi-person-plus-fill"></i>
        </div>
      </div>
      <div className="container mb-5 pb-5">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card border-0 shadow-lg rounded-5 overflow-hidden">
              <div className="card-body p-4 p-md-5">
                {flash.success ? (<>
                  <div className="alert glass-badge border-0 rounded-4 mb-4 text-center p-4">
                    <i className="bi bi-check-circle-fill fs-3 d-block mb-2"></i>{" "}
                    <span className="fw-bold">{flash.success}</span>
                  </div>
                </>) : null}
                {flash.error ? (<>
                  <div className="alert alert-danger border-0 rounded-4 mb-4">
                    {flash.error}
                  </div>
                </>) : null}
                <form method="post" action="/join">
                  <div className="row g-4">
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input type="text" name="name" className="form-control border-0 bg-light rounded-4" id="nameInput" placeholder={t('full_name')} defaultValue={old.name} required />{" "}
                        <label htmlFor="nameInput">{t('full_name')}</label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input type="email" name="email" className="form-control border-0 bg-light rounded-4" id="emailInput" placeholder={t('email_address')} defaultValue={old.email} required />{" "}
                        <label htmlFor="emailInput">{t('email_address')}</label>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="form-floating">
                        <input type="text" name="phone" className="form-control border-0 bg-light rounded-4" id="phoneInput" placeholder={t('phone')} defaultValue={old.phone} required />{" "}
                        <label htmlFor="phoneInput">{t('phone')}</label>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="form-floating">
                        <textarea name="bio" className="form-control border-0 bg-light rounded-4" id="bioInput" placeholder={t('why_join')} style={{ height: "150px" }} required defaultValue={old.bio} />
                        <label htmlFor="bioInput">{t('why_join')}</label>
                      </div>
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn btn-primary w-100 py-3 rounded-pill fw-bold fs-5 shadow-lg hover-lift">
                        {` ${t('submit_application')} `}
                        <i className="bi bi-arrow-left ms-2"></i>{" "}
                      </button>
                    </div>
                    <div className="d-none" aria-hidden="true">
                      <label>{t('website')}</label>{" "}
                      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                    </div>
                  </div>
                </form>
              </div>
            </div>
            <div className="row mt-5 g-4 text-center">
              <div className="col-md-4">
                <div className="p-4 glass-card rounded-4 shadow-sm h-100 border-bottom border-primary border-4 hover-lift">
                  <i className="bi bi-patch-check fs-1 text-primary mb-3 d-block"></i>
                  <h6 className="fw-bold mb-2">{t('full_membership')}</h6>
                  <p className="small text-muted mb-0">{t('full_membership_desc')}</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="p-4 glass-card rounded-4 shadow-sm h-100 border-bottom border-primary border-4 hover-lift">
                  <i className="bi bi-heart fs-1 text-primary mb-3 d-block"></i>
                  <h6 className="fw-bold mb-2">{t('volunteer')}</h6>
                  <p className="small text-muted mb-0">{t('volunteer_desc')}</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="p-4 glass-card rounded-4 shadow-sm h-100 border-bottom border-primary border-4 hover-lift">
                  <i className="bi bi-briefcase fs-1 text-primary mb-3 d-block"></i>
                  <h6 className="fw-bold mb-2">{t('partnership')}</h6>
                  <p className="small text-muted mb-0">{t('partnership_desc')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
.opacity-10 { opacity: 0.1; }
/* Form floating label fix for RTL */
html[dir="rtl"] .form-floating > label {
    right: 0 !important;
    left: auto !important;
}
html[dir="rtl"] .form-floating > .form-control:focus ~ label,
html[dir="rtl"] .form-floating > .form-control:not(:placeholder-shown) ~ label {
    transform: scale(.85) translateY(-.5rem) translateX(-0.15rem) !important;
}
` }} />
    </Frontend>
  );
}
