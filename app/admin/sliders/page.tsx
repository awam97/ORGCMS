import { Fragment } from 'react';
import { listTranslated } from '@/lib/admin/queries';
import { upload, url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { AddLink, EmptyState, PageHero, ThumbnailCard, t } from '@/components/admin/parts';

export default async function Page() {
  const sliders = await listTranslated('sliders');
  return (
    <Panel title={t('manage_sliders')} scripts={<script src="/assets/js/admin-sort.js" />}>
      <PageHero icon="bi-images" title={t('manage_sliders')} description={`${sliders.length} ${t('sliders_active')}`}>
        <AddLink href="admin/sliders/new" label={t('add_new')} />
      </PageHero>
      <div className="row g-4" id="sliderGrid" data-sort-url="/admin/sliders/reorder">
        {sliders.map((item, i1) => (
          <Fragment key={i1}>
            <div className="col-md-6 col-xl-4 slider-item" data-sort-id={item.id} draggable>
              <ThumbnailCard
                className="slider-card"
                image={upload('sliders', item.image ?? 'default.jpg')}
                fallback="https://images.unsplash.com/photo-1526976663186-5915d42fd22a?q=80&w=600&auto=format&fit=crop"
                height="220px"
                position={`${item.image_focus_x ?? 50}% ${item.image_focus_y ?? 50}%`}
                topLeft={
                  <span className="badge rounded-pill text-white px-3 py-2 shadow-sm" style={{ backgroundColor: 'rgba(51, 51, 51, 0.5)' }}>
                    <i className="bi bi-grip-vertical me-1"></i>
                    {t('drag_to_reorder')}
                  </span>
                }
                topRight={
                  <span className="badge glass-badge rounded-pill px-3 py-2 shadow-sm text-dark">
                    <i className="bi bi-sort-numeric-down me-1"></i>
                    {` ${item.sort_order ?? 0}`}
                  </span>
                }
                bottom={<h5 className="text-white fw-bold mb-0">{item.title ?? 'No Arabic Title'}</h5>}
              >
                {item.link ? (
                  <>
                    <div className="bg-light p-2 rounded-3 mb-4 d-flex align-items-center">
                      <i className="bi bi-link-45deg text-primary me-2 fs-5"></i>{' '}
                      <span className="small text-truncate d-block" style={{ maxWidth: '200px' }}>
                        {item.link}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-muted small mb-4">
                      <i>{t('no_link')}</i>
                    </p>
                  </>
                )}
                <div className="d-flex gap-2 align-items-center">
                  <form action={url('admin/sliders/delete/' + item.id)} method="post" className="flex-shrink-0">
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
                  <a href={url('admin/sliders/edit/' + item.id)} className="btn btn-soft-primary rounded-pill ajax-form">
                    {' '}
                    <i className="bi bi-pencil-square me-1"></i>
                    {` ${t('edit')} `}
                  </a>
                </div>
              </ThumbnailCard>
            </div>
          </Fragment>
        ))}
        {sliders.length === 0 ? (
          <>
            <div className="col-12">
              <EmptyState icon="bi-images" title={t('no_sliders_title')} message={t('no_records')} addHref="admin/sliders/new" />
            </div>
          </>
        ) : null}
      </div>
      <style
        dangerouslySetInnerHTML={{
          __html: `
.slider-item {
    cursor: grab;
    transition: opacity .2s ease;
}
.slider-item:active {
    cursor: grabbing;
}
.slider-item.dragging {
    opacity: .55;
}
.slider-item.drag-over {
    outline: 2px dashed var(--primary-color);
    outline-offset: 4px;
}
`,
        }}
      />
    </Panel>
  );
}
