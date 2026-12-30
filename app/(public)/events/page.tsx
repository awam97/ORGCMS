import { Fragment } from 'react';
import Frontend from '@/components/site/Frontend';
import { eventPath } from '@/lib/event-calendar';
import { getLocale, translator } from '@/lib/i18n';
import { picture } from '@/lib/pictures';
import { listEvents } from '@/lib/public-data';
import { inlineJson, shortDate, upload, url } from '@/lib/text';

export default async function EventsPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = await getLocale(params);
  const t = translator(locale);
  const events = await listEvents(locale);
  const calendar = { locale, events: events.map((e) => ({ title: e.title ?? '', start: e.event_date, url: eventPath(e) })) };

  return (
    <Frontend locale={locale} title={t('events')} scripts={<>
      <script src="/assets/vendor/fullcalendar/index.global.min.js" />
      <script id="event-calendar-data" type="application/json" dangerouslySetInnerHTML={{ __html: inlineJson(calendar) }} />
      <script src="/assets/js/event-calendar.js" />
    </>}>
      <div id="events-header" className="landing-page-hero">
        <div className="container py-5 text-center position-relative" style={{ zIndex: 2 }}>
          <h1 className="display-4 fw-bold mb-3">{t('events')}</h1>
          <nav aria-label="breadcrumb" className="landing-page-breadcrumb-wrap">
            <ol className="breadcrumb mb-0 landing-page-breadcrumb">
              <li className="breadcrumb-item"><a href="/"><i className="bi bi-house-door-fill me-1"></i>{t('home')}</a></li>
              <li className="breadcrumb-item active" aria-current="page">{t('events')}</li>
            </ol>
          </nav>
        </div>
      </div>
      <div id="events-layout" className="container py-5">
        <div className="row g-5">
          <div id="events-calendar" className="col-lg-7">
            <div className="section-title mb-4">
              <h4 className="fw-bold d-flex align-items-center">
                <span className="bg-primary-subtle p-2 rounded-3 me-3">{" "}
                  <i className="bi bi-calendar-range text-primary"></i>{" "}
                </span>
                {` ${t('event_calendar')}`}
              </h4>
            </div>
            <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="card-body p-0">
                <div id="calendar" dangerouslySetInnerHTML={{ __html: '' }} />
              </div>
            </div>
          </div>
          <div id="events-list" className="col-lg-5">
            <div className="section-title mb-4">
              <h4 className="fw-bold d-flex align-items-center">
                <span className="bg-primary-subtle p-2 rounded-3 me-3">{" "}
                  <i className="bi bi-list-stars text-primary"></i>{" "}
                </span>
                {` ${t('upcoming_events')}`}
              </h4>
            </div>
            <div className="events-list">
              {events.length > 0 ? (<>
                {events.map((e, i1) => (<Fragment key={i1}>
                  <div className="grid-card hover-lift mb-4 overflow-hidden rounded-4 shadow-sm bg-white border-0">
                    <div className="row g-0 align-items-center">
                      <div className="col-4">
                        <div className="img-aspect-ratio" style={{ '--aspect-ratio': '1/1' } as React.CSSProperties}>
                          <img src={picture(upload('events', e.image), 384)} loading="lazy" alt={e.title ?? ''} data-fallback="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&auto=format&fit=crop" />
                        </div>
                      </div>
                      <div className="col-8">
                        <div className="p-3">
                          <div className="d-flex align-items-center gap-2 mb-1 text-primary small fw-bold">
                            <i className="bi bi-calendar3"></i>{" "}
                            <span>{shortDate(e.event_date)}</span>
                          </div>
                          <h6 className="fw-bold mb-2">
                            <a href={eventPath(e)} className="text-dark text-decoration-none hover-primary stretched-link">
                              {` ${e.title} `}
                            </a>
                          </h6>
                          <p className="text-secondary small mb-0 d-flex align-items-center">
                            <i className="bi bi-geo-alt-fill me-1 text-primary"></i>{" "}
                            <span className="text-truncate">{e.location}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Fragment>))}
              </>) : (<>
                <div className="empty-state soft-shadow border-0 py-5">
                  <div className="empty-state-icon" style={{ width: "80px", height: "80px", fontSize: "2.5rem" }}>
                    <i className="bi bi-calendar-x"></i>
                  </div>
                  <h5 className="fw-bold mt-4">{t('no_events_title')}</h5>
                  <p className="text-secondary mx-auto mb-0" style={{ maxWidth: "300px" }}>{t('no_events')}</p>
                </div>
              </>)}
            </div>
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
#calendar {
    padding: 20px;
    background: #fff;
}
.fc .fc-toolbar-title { font-size: 1.25rem; font-weight: 700; }
.fc .fc-button-primary { background-color: var(--bs-primary); border-color: var(--bs-primary); }
.fc .fc-button-primary:hover { background-color: #0d6efd; border-color: #0d6efd; }
.fc .fc-daygrid-day-number { font-weight: 600; text-decoration: none; color: #333; }
.premium-event { background-color: var(--bs-primary-subtle) !important; border: none !important; color: var(--bs-primary) !important; font-weight: 600 !important; border-radius: 4px !important; padding: 2px 5px !important; }
.opacity-10 { opacity: 0.1; }
/* Grid adjustments for horizontal event cards */
.grid-card .img-aspect-ratio img {
    transition: transform 0.5s ease;
}
.grid-card:hover .img-aspect-ratio img {
    transform: scale(1.1);
}
` }} />
    </Frontend>
  );
}
