import { Fragment } from 'react';
import { notFound } from 'next/navigation';
import Frontend from '@/components/site/Frontend';
import { eventPath, googleCalendarUrl, hasStarted, icsPath } from '@/lib/event-calendar';
import { readFlash } from '@/lib/flash';
import { getLocale, translator } from '@/lib/i18n';
import { pictureSizes, siteHost } from '@/lib/pictures';
import { activeCities, findEvent } from '@/lib/public-data';
import { inlineJson, longDateTime, richText, upload } from '@/lib/text';

export default async function EventDetailPage({ params }: { params: Promise<{ locale?: string; id: string }> }) {
  const locale = await getLocale(params);
  const t = translator(locale);
  const event = await findEvent(locale, decodeURIComponent((await params).id));
  if (!event) notFound();
  const [cities, flash] = await Promise.all([activeCities(), readFlash()]);
  const old = flash.old ?? {};
  const open = !hasStarted(event);
  const labels = { loading: t('loading'), success: t('enrollment_success'), failed: t('enrollment_failed'), close: t('close') };

  return (
    <Frontend locale={locale} title={`${event.title ?? ''} - ${t('events')}`} scripts={<>
      <script id="event-enroll-data" type="application/json" dangerouslySetInnerHTML={{ __html: inlineJson({ labels, open: Boolean(flash.success || flash.error) }) }} />
      <script src="/assets/js/event-enroll.js" />
    </>}>
      <div className="container py-5">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><a href="/" className="text-decoration-none">{t('home')}</a></li>
            <li className="breadcrumb-item"><a href="/events" className="text-decoration-none">{t('events')}</a></li>
            <li className="breadcrumb-item active" aria-current="page">{event.title}</li>
          </ol>
        </nav>
        <div className="row g-5">
          <div className="col-lg-8">
            <div className="project-detail-header shadow-lg">
              <img {...pictureSizes(upload('events', event.image), 1920, 'max(100vw, 750px)')} fetchPriority="high" alt={event.title ?? ''} className="project-detail-img" data-fallback="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&auto=format&fit=crop" />
            </div>
            <div className="project-content card border-0 shadow-sm p-4 p-md-5 rounded-4 mb-5">
              <h1 className="fw-bold mb-4 text-primary">{event.title}</h1>
              <div className="mb-4 text-secondary" dangerouslySetInnerHTML={richText(event.details)} />
            </div>
          </div>
          <div className="col-lg-4">
            <div className="project-sidebar">
              <h4 className="fw-bold mb-4 border-bottom pb-2">{t('event_details')}</h4>
              <div className="project-meta-item">
                <div className="project-meta-icon">
                  <i className="bi bi-clock"></i>
                </div>
                <div>
                  <div className="small text-secondary">{t('date_time')}</div>
                  <div className="fw-bold">{longDateTime(event.event_date)}</div>
                </div>
              </div>
              <div className="project-meta-item">
                <div className="project-meta-icon">
                  <i className="bi bi-geo-alt"></i>
                </div>
                <div>
                  <div className="small text-secondary">{t('location')}</div>
                  <div className="fw-bold">{event.location}</div>
                </div>
              </div>
              <div className="project-meta-item">
                <div className="project-meta-icon">
                  <i className="bi bi-check2-circle"></i>
                </div>
                <div>
                  <div className="small text-secondary">Status</div>
                  <div className="fw-bold">
                    {open ? (<>
                      <span className="badge bg-success text-uppercase">{t('registration_open')}</span>{" "}
                    </>) : (<>{" "}
                      <span className="badge bg-secondary text-uppercase">Past Event</span>
                    </>)}
                  </div>
                </div>
              </div>
              <hr className="my-4" />
              <div className="text-center">
                <p className="small text-secondary mb-3">{t('add_to_calendar')}</p>
                <div className="d-flex justify-content-center gap-2">
                  <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm rounded-pill w-100">{" "}
                    <i className="bi bi-google me-1"></i>{" "}Google{" "}</a>{" "}
                  <a href={`webcal://${siteHost()}${icsPath(event)}`} className="btn btn-outline-primary btn-sm rounded-pill w-100">{" "}
                    <i className="bi bi-apple me-1"></i>{" "}Apple{" "}</a>
                </div>
              </div>
              <div className="mt-5">
                {open ? (<>
                  <button type="button" className="btn btn-primary w-100 rounded-pill py-3 fw-bold" data-bs-toggle="modal" data-bs-target="#eventEnrollModal">
                    {` ${t('join_event')} `}
                  </button>
                </>) : (<>
                  <div className="alert alert-secondary border-0 rounded-4 mb-0">
                    {t('registration_closed')}
                  </div>
                </>)}
              </div>
            </div>
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
.modal-section {
    background: #fff;
    border: 1px solid rgba(0,0,0,.06);
    border-radius: 1.5rem;
    padding: 1.25rem;
}
.modal-section-title {
    display: flex;
    align-items: center;
    gap: .65rem;
    font-weight: 700;
    margin-bottom: 1rem;
}
.modal-section-title i {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(var(--primary-rgb), 0.1);
    color: var(--primary-color);
}
.success-check {
    width: 92px;
    height: 92px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(25, 135, 84, 0.12);
    color: #198754;
    font-size: 3rem;
}
` }} />
      {open ? (<>
        <div className="modal fade" id="eventEnrollModal" tabIndex={-1} aria-labelledby="eventEnrollModalLabel" aria-hidden="true">
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg rounded-5">
              <div className="modal-body p-4 p-md-5" data-enroll-body>
                {flash.success ? (<>
                  <div className="text-center py-4">
                    <div className="success-check mx-auto mb-4">
                      <i className="bi bi-check-lg"></i>
                    </div>
                    <h3 className="fw-bold mb-3">{t('enrollment_success')}</h3>
                    <p className="text-muted mb-0">{flash.success}</p>
                  </div>
                  <div className="d-flex justify-content-center mt-4">
                    <button type="button" className="btn btn-primary rounded-pill px-5" data-bs-dismiss="modal">{t('close')}</button>
                  </div>
                </>) : (<>
                  <div className="alert alert-danger border-0 rounded-4 d-none" data-enroll-error>{flash.error}</div>
                  <form action={`${eventPath(event)}/enroll`} method="post">
                    <input type="text" name="website" className="d-none" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                    <div className="modal-section">
                      <div className="modal-section-title">
                        <i className="bi bi-person-circle"></i>{" "}
                        <span>{t('contact_details')}</span>
                      </div>
                      <p className="text-muted small mb-4">{event.title}</p>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">{t('full_name')}</label>{" "}
                          <input type="text" name="name" className="form-control" required defaultValue={old.name} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">{t('email_address')}</label>{" "}
                          <input type="email" name="email" className="form-control" required defaultValue={old.email} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">{t('phone')}</label>{" "}
                          <input type="text" name="phone" className="form-control" defaultValue={old.phone} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">{t('city')}</label>{" "}
                          <select name="city" className="form-select" defaultValue={old.city}>
                            <option value="">{t('choose_city')}</option>
                            {cities.map((city, i1) => (<Fragment key={i1}>
                              <option value={city.id}>
                                {city.name}
                              </option>
                            </Fragment>))}
                          </select>
                        </div>
                      </div>
                      <div className="mt-3">
                        <label className="form-label fw-semibold">{t('reason_to_participate')}</label>
                        <textarea name="reason" className="form-control" rows={6} required defaultValue={old.reason} />
                      </div>
                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-4 pt-3 border-top">
                        <button type="button" className="btn btn-light px-4" data-bs-dismiss="modal">{t('cancel')}</button>{" "}
                        <button type="submit" className="btn btn-primary px-5">{t('join_event')}</button>
                      </div>
                    </div>
                  </form>
                </>)}
              </div>
            </div>
          </div>
        </div>
      </>) : null}
    </Frontend>
  );
}
