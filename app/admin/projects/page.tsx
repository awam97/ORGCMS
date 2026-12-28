import { Fragment } from 'react';
import { listTranslated, registrationCounts } from '@/lib/admin/queries';
import { upload, url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { AddLink, EmptyState, PageHero, ThumbnailCard, t } from '@/components/admin/parts';

export default async function Page() {
  const [projects, counts] = await Promise.all([listTranslated('projects'), registrationCounts('projects')]);
  return (
    <Panel title={t('manage_projects')}>
      <PageHero icon="bi-briefcase" title={t('manage_projects')} description={`${projects.length} ${t('projects_total')}`}>
        <AddLink href="admin/projects/new" label={t('add_new')} />
      </PageHero>
      <div className="row g-4">
        {projects.map((item, i1) => (
          <Fragment key={i1}>
            <div className="col-md-6 col-xl-4">
              <ThumbnailCard
                image={upload('projects', item.image ?? 'default.jpg')}
                fallback="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=600&auto=format&fit=crop"
                height="200px"
                topLeft={<span className="badge glass-badge rounded-pill px-3 py-2 shadow-sm text-dark">{item.category ?? ''}</span>}
                topRight={
                  item.status === 'ongoing' ? (
                    <span className="badge bg-primary rounded-pill px-3 py-2 shadow-sm">{t('ongoing')}</span>
                  ) : (
                    <span className="badge bg-success rounded-pill px-3 py-2 shadow-sm">{t('completed')}</span>
                  )
                }
              >
                <h5 className="card-title fw-bold mb-3 line-clamp-2">{item.title ?? ''}</h5>
                <p className="text-muted small mb-4">
                  <i className="bi bi-geo-alt text-primary me-1"></i>
                  {` ${item.location ?? '-'}`}
                </p>
                <div className="d-flex gap-2 mt-auto align-items-center flex-wrap">
                  <form action={url('admin/projects/delete/' + item.id)} method="post" className="flex-shrink-0">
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
                  <div className="d-flex gap-2 flex-wrap flex-grow-1">
                    <a href={url('admin/projects/edit/' + item.id)} className="btn btn-soft-primary rounded-pill ajax-form" title={t('edit')} data-modal-title={t('edit')}>
                      {' '}
                      <i className="bi bi-pencil-square me-1"></i>
                      {` ${t('edit')} `}
                    </a>{' '}
                    <a href={url('admin/projects/registrations/' + item.id)} className="btn btn-light rounded-pill">
                      {' '}
                      <i className="bi bi-person-lines-fill me-2"></i>
                      {` ${t('project_registrations')} `}
                      {counts[item.id] ? (
                        <>
                          {' '}
                          <span className="badge bg-primary ms-2">{counts[item.id]}</span>{' '}
                        </>
                      ) : null}{' '}
                    </a>
                  </div>
                </div>
              </ThumbnailCard>
            </div>
          </Fragment>
        ))}
        {projects.length === 0 ? (
          <>
            <div className="col-12">
              <EmptyState icon="bi-folder-x" title={t('no_projects_title')} message={t('no_projects')} addHref="admin/projects/new" />
            </div>
          </>
        ) : null}
      </div>
    </Panel>
  );
}
