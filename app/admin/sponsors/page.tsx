import { Fragment } from 'react';
import { rows } from '@/lib/admin/db';
import { url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { AddLink, EmptyState, PageHero, ThumbnailCard, t } from '@/components/admin/parts';

export default async function Page() {
  const sponsors = await rows('SELECT * FROM sponsors ORDER BY sort_order, id');
  return (
    <Panel title={t('manage_sponsors')}>
      <PageHero icon="bi-award" title={t('manage_sponsors')} description={`${sponsors.length} ${t('total_items')}`}>
        <AddLink href="admin/sponsors/new" label={t('add_new')} titled={false} />
      </PageHero>
      <div className="row g-4">
        {sponsors.map((item, i1) => (
          <Fragment key={i1}>
            <div className="col-md-6 col-xl-3">
              <ThumbnailCard
                image={url(item.logo_path ?? '')}
                fallback="https://via.placeholder.com/600x400?text=Sponsor"
                height="180px"
                topRight={
                  item.is_active ? (
                    <span className="badge bg-success rounded-pill px-3 py-2 shadow-sm">{t('active')}</span>
                  ) : (
                    <span className="badge bg-secondary rounded-pill px-3 py-2 shadow-sm">{t('inactive')}</span>
                  )
                }
              >
                <h5 className="card-title fw-bold mb-2 line-clamp-2">{item.name ?? ''}</h5>
                {item.website_url ? (
                  <>
                    <a href={item.website_url} target="_blank" rel="noopener" className="text-primary small text-decoration-none d-inline-block mb-3">
                      {' '}
                      <i className="bi bi-link-45deg me-1"></i>
                      {`${item.website_url} `}
                    </a>
                  </>
                ) : null}
                <div className="d-flex gap-2 mt-auto align-items-center flex-wrap">
                  <form action={url('admin/sponsors/delete/' + item.id)} method="post" className="flex-shrink-0">
                    <button
                      type="submit"
                      className="btn btn-soft-danger rounded-circle p-2 d-inline-flex align-items-center justify-content-center"
                      data-confirm={t('confirm_delete')}
                      title={t('delete')}
                    >
                      {' '}
                      <i className="bi bi-trash"></i>{' '}
                    </button>
                  </form>
                  <a href={url('admin/sponsors/edit/' + item.id)} className="btn btn-soft-primary rounded-pill ajax-form">
                    {' '}
                    <i className="bi bi-pencil-square me-1"></i>
                    {` ${t('edit')} `}
                  </a>
                </div>
              </ThumbnailCard>
            </div>
          </Fragment>
        ))}
        {sponsors.length === 0 ? (
          <>
            <div className="col-12">
              <EmptyState icon="bi-award" title={t('no_sponsors_title')} message={t('no_sponsors')} addHref="admin/sponsors/new" />
            </div>
          </>
        ) : null}
      </div>
    </Panel>
  );
}
