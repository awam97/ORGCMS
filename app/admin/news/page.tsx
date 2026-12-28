import { Fragment } from 'react';
import { listTranslated } from '@/lib/admin/queries';
import { stripTags, upload, url, wordLimiter } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { AddLink, EmptyState, PageHero, ThumbnailCard, day, t } from '@/components/admin/parts';

export default async function Page() {
  const news = await listTranslated('news');
  return (
    <Panel title={t('manage_news')}>
      <PageHero icon="bi-newspaper" title={t('manage_news')} description={`${news.length} ${t('total_items')}`}>
        <AddLink href="admin/news/new" label={t('add_new')} />
      </PageHero>
      <div className="row g-4">
        {news.map((item, i1) => (
          <Fragment key={i1}>
            <div className="col-md-6 col-xl-4">
              <ThumbnailCard
                image={upload('news', item.image ?? 'default.jpg')}
                fallback="https://via.placeholder.com/400x200?text=%D8%AE%D8%A8%D8%B1"
                height="200px"
                topLeft={
                  <span className="badge rounded-pill px-3 backdrop-blur" style={{ backgroundColor: 'rgba(51, 51, 51, 0.5)' }}>
                    {day(item.created_at) || '-'}
                  </span>
                }
                topRight={item.status === 'draft' ? <span className="badge rounded-pill px-3 bg-warning text-dark">{t('draft')}</span> : undefined}
              >
                <h5 className="card-title fw-bold mb-3">{item.title ?? ''}</h5>
                <p className="text-muted small mb-4">{wordLimiter(stripTags(item.content ?? ''), 20)}</p>
                <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top gap-2">
                  <form action={url('admin/news/delete/' + item.id)} method="post" className="flex-shrink-0">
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
                  <div className="d-flex gap-2 flex-wrap justify-content-end ms-auto">
                    <a href={url('admin/news/edit/' + item.id)} className="btn btn-soft-primary rounded-pill ajax-form" title={t('edit')}>
                      {' '}
                      <i className="bi bi-pencil-square me-1"></i>
                      {` ${t('edit')} `}
                    </a>
                  </div>
                </div>
              </ThumbnailCard>
            </div>
          </Fragment>
        ))}
        {news.length === 0 ? (
          <>
            <div className="col-12">
              <EmptyState icon="bi-newspaper" title={t('no_news_title')} message={t('no_news')} addHref="admin/news/new" />
            </div>
          </>
        ) : null}
      </div>
    </Panel>
  );
}
