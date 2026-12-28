import { Fragment } from 'react';
import { listTranslated, registrationCounts } from '@/lib/admin/queries';
import { upload, url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { AddLink, EmptyState, PageHero, ThumbnailCard, day, t } from '@/components/admin/parts';

export default async function Page() {
  const [events, counts] = await Promise.all([listTranslated('events'), registrationCounts('events')]);
  return (
    <Panel title={t('manage_events')}>
      <PageHero icon="bi-calendar-event" title={t('manage_events')} description={`${events.length} ${t('total_events')}`}>
        <AddLink href="admin/events/new" label={t('add_new')} />
      </PageHero>
      <div className="row g-4">
        {events.map((item, i1) => (
          <Fragment key={i1}>
            <div className="col-md-6 col-xl-4">
              <ThumbnailCard
                image={upload('events', item.image ?? 'default.jpg')}
                fallback="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=600&auto=format&fit=crop"
                height="200px"
                topLeft={
                  <span className="badge glass-badge rounded-pill px-3 py-2 shadow-sm text-dark">
                    <i className="bi bi-calendar3 me-1"></i>
                    {day(item.event_date) || '-'}
                  </span>
                }
              >
                <h5 className="card-title fw-bold mb-3 line-clamp-2">{item.title ?? ''}</h5>
                <p className="text-muted small mb-4">
                  <i className="bi bi-geo-alt text-primary me-1"></i>
                  {` ${item.location ?? '-'}`}
                </p>
                <div className="d-flex gap-2 mt-auto align-items-center flex-wrap">
                  <form action={url('admin/events/delete/' + item.id)} method="post" className="flex-shrink-0">
                    <button
                      type="submit"
                      className="btn btn-soft-danger rounded-circle p-2 d-inline-flex align-items-center justify-content-center"
                      data-confirm={t('confirm_delete')}
                      title={t('delete')}
                      aria-label={t('delete')}
                    >
                      {' '}
                      <i className="bi bi-trash"></i>{' '}
                    </button>
                  </form>
                  <a href={url('admin/events/edit/' + item.id)} className="btn btn-soft-primary rounded-pill ajax-form">
                    {' '}
                    <i className="bi bi-pencil-square me-1"></i>
                    {` ${t('edit')} `}
                  </a>{' '}
                  <a href={url('admin/events/registrations/' + item.id)} className="btn btn-light rounded-pill">
                    {' '}
                    <i className="bi bi-person-lines-fill me-1"></i>
                    {` ${t('event_registrations')} `}
                    {counts[item.id] ? (
                      <>
                        {' '}
                        <span className="badge bg-primary ms-2">{counts[item.id]}</span>{' '}
                      </>
                    ) : null}{' '}
                  </a>
                </div>
              </ThumbnailCard>
            </div>
          </Fragment>
        ))}
        {events.length === 0 ? (
          <>
            <div className="col-12">
              <EmptyState icon="bi-calendar-event" title={t('no_events_title')} message={t('no_events')} addHref="admin/events/new" />
            </div>
          </>
        ) : null}
      </div>
    </Panel>
  );
}
