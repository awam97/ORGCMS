import { Fragment } from 'react';
import { rows } from '@/lib/admin/db';
import { url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { t } from '@/components/admin/parts';

export default async function Page() {
  const media = await rows('SELECT * FROM media ORDER BY id DESC');
  return (
    <Panel title={t('media_library')} scripts={<script src="/assets/js/admin-media.js" />}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <div className="bg-primary bg-opacity-10 p-3 rounded-4 me-3">
            <i className="bi bi-collection-play text-primary fs-3"></i>
          </div>
          <div>
            <h3 className="fw-bold mb-0">{t('media_library')}</h3>
            <p className="text-muted small mb-0">{`${media.length} ${t('total_items')}`}</p>
          </div>
        </div>
        <button type="button" className="btn btn-primary rounded-pill px-4 py-2 shadow-sm" data-bs-toggle="modal" data-bs-target="#uploadModal">
          {' '}
          <i className="bi bi-upload me-2"></i>
          {` ${t('upload_new')} `}
        </button>
      </div>
      <div className="admin-table-container">
        <div className="row g-3" id="mediaGrid">
          {media.map((item, i1) => (
            <Fragment key={i1}>
              <div className="col-6 col-md-4 col-lg-3 col-xl-2 media-item" id={`media-${item.id}`}>
                <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden position-relative card-hover">
                  {String(item.file_type).includes('image') ? (
                    <>
                      <img src={url(item.file_path)} className="card-img-top" style={{ height: '150px', objectFit: 'cover' }} />
                    </>
                  ) : (
                    <>
                      <div className="bg-light d-flex align-items-center justify-content-center" style={{ height: '150px' }}>
                        <i className="bi bi-file-earmark-play display-4 text-secondary"></i>
                      </div>
                    </>
                  )}
                  <div className="card-body p-2 text-center">
                    <p className="small text-truncate mb-0" title={item.file_name}>
                      {item.file_name}
                    </p>
                  </div>
                  <div className="position-absolute top-0 end-0 m-2">
                    <button className="btn btn-danger btn-sm rounded-circle shadow" type="button" title="حذف الملف" aria-label="حذف الملف" data-delete-media={item.id}>
                      {' '}
                      <i className="bi bi-trash"></i>{' '}
                    </button>
                  </div>
                </div>
              </div>
            </Fragment>
          ))}
          {media.length === 0 ? (
            <>
              <div className="col-12">
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <i className="bi bi-collection-play"></i>
                  </div>
                  <h3 className="fw-bold">{t('no_records')}</h3>
                  <p className="text-muted mb-4">لا توجد ملفات في مكتبة الوسائط حالياً.</p>
                  <button type="button" className="btn btn-primary rounded-pill px-4" data-bs-toggle="modal" data-bs-target="#uploadModal">
                    {' '}
                    <i className="bi bi-upload me-2"></i>
                    {` ${t('upload_new')} `}
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
      <div className="modal fade" id="uploadModal" tabIndex={-1}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg rounded-4">
            <div className="modal-header modal-header-brand">
              <div className="modal-header-stack">
                <span className="modal-header-badge">
                  {' '}
                  <i className="bi bi-cloud-arrow-up"></i>
                  {` ${t('upload_new')} `}
                </span>
                <h5 className="modal-title fw-bold mb-0">{t('upload_media')}</h5>
              </div>
              <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body">
              <div className="modal-body-inner">
                <form id="mediaUploadForm" encType="multipart/form-data">
                  <div className="modal-section">
                    <div className="modal-section-title">
                      <i className="bi bi-cloud-arrow-up"></i> <span>{t('upload_new_file')}</span>
                    </div>
                    <label htmlFor="mediaFileInput" className="upload-area p-5 border-2 border-dashed rounded-4 text-center bg-light mb-3 cursor-pointer d-block" id="dropZone">
                      {' '}
                      <i className="bi bi-cloud-arrow-up display-3 text-primary mb-3"></i>
                      <p className="mb-0 text-muted">اسحب الملفات هنا أو اضغط للاختيار</p>
                      <input type="file" name="file" id="mediaFileInput" className="d-none" multiple />{' '}
                    </label>
                    <div id="uploadStatus"></div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}
