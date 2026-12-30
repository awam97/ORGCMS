import Frontend from '@/components/site/Frontend';
import { readFlash } from '@/lib/flash';
import { getLocale, translator } from '@/lib/i18n';
import { getSite } from '@/lib/site';

export default async function ContactPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = await getLocale(params);
  const t = translator(locale);
  const flash = await readFlash();
  const old = flash.old ?? {};
  const site = await getSite();

  return (
    <Frontend locale={locale} title={t('contact')} flash={flash}>
      <div id="contact-header" className="landing-page-hero">
        <div className="container py-5 text-center position-relative" style={{ zIndex: 2 }}>
          <h1 className="display-4 fw-bold mb-3">{t('contact_us')}</h1>
          <nav aria-label="breadcrumb" className="landing-page-breadcrumb-wrap">
            <ol className="breadcrumb mb-0 landing-page-breadcrumb">
              <li className="breadcrumb-item"><a href="/"><i className="bi bi-house-door-fill me-1"></i>{t('home')}</a></li>
              <li className="breadcrumb-item active" aria-current="page">{t('contact')}</li>
            </ol>
          </nav>
        </div>
      </div>
      <div id="contact-layout" className="container mb-5 pb-5">
        <div className="row g-5">
          <div id="contact-info" className="col-lg-4">
            <div className="card border-0 shadow-lg rounded-5 overflow-hidden h-100 glass-card">
              <div className="card-body p-4 p-md-5">
                <h4 className="fw-bold mb-4">{t('get_in_touch')}</h4>
                <div className="d-flex align-items-start mb-4">
                  <div className="bg-primary-subtle p-3 rounded-4 me-3">
                    <i className="bi bi-geo-alt-fill text-primary fs-4"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">{t('visit_us')}</h6>
                    <span className="text-muted">{site.value('address', '123 Tripoli St, Libya')}</span>
                  </div>
                </div>
                <div className="d-flex align-items-start mb-4">
                  <div className="bg-primary-subtle p-3 rounded-4 me-3">
                    <i className="bi bi-telephone-fill text-primary fs-4"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">{t('call_us')}</h6>
                    <span className="text-muted" dir="ltr">{site.value('phone', '+218 00 000 0000')}</span>
                  </div>
                </div>
                <div className="d-flex align-items-start mb-4">
                  <div className="bg-primary-subtle p-3 rounded-4 me-3">
                    <i className="bi bi-envelope-fill text-primary fs-4"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">{t('email_us')}</h6>
                    <span className="text-muted">{site.value('email', 'info@example.org')}</span>
                  </div>
                </div>
                <hr className="my-4 opacity-50" />
                <h6 className="fw-bold mb-3">{t('follow_us')}</h6>
                <div className="d-flex gap-2">
                  <a href="#" className="btn btn-primary rounded-circle shadow-sm"><i className="bi bi-facebook"></i></a>{" "}
                  <a href="#" className="btn btn-primary rounded-circle shadow-sm"><i className="bi bi-twitter-x"></i></a>{" "}
                  <a href="#" className="btn btn-primary rounded-circle shadow-sm"><i className="bi bi-instagram"></i></a>{" "}
                  <a href="#" className="btn btn-primary rounded-circle shadow-sm"><i className="bi bi-linkedin"></i></a>
                </div>
              </div>
            </div>
          </div>
          <div id="contact-form" className="col-lg-8">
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
                <form method="post" action="/contact">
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
                        <input type="text" name="subject" className="form-control border-0 bg-light rounded-4" id="subjectInput" placeholder={t('subject')} defaultValue={old.subject} required />{" "}
                        <label htmlFor="subjectInput">{t('subject')}</label>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="form-floating">
                        <textarea name="message" className="form-control border-0 bg-light rounded-4" id="messageInput" placeholder={t('message')} style={{ height: "150px" }} required defaultValue={old.message} />
                        <label htmlFor="messageInput">{t('message')}</label>
                      </div>
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn btn-primary w-100 py-3 rounded-pill fw-bold fs-5 shadow-lg hover-lift">
                        {` ${t('send_message')} `}
                        <i className="bi bi-send-fill ms-2"></i>{" "}
                      </button>
                    </div>
                    <div className="d-none" aria-hidden="true">
                      <label>{t('website')}</label>{" "}
                      <input type="text" name="company" tabIndex={-1} autoComplete="off" />
                    </div>
                  </div>
                </form>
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
