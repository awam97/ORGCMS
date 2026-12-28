import { upload, url } from '@/lib/text';
import { t } from '../parts';
import type { FormProps } from './types';

export default function NewsForm({ record: news, ar, isNew, ajax }: FormProps) {
  return (
    <div className={ajax ? undefined : 'row justify-content-center'}>
      <div className={ajax ? 'col-12' : 'col-lg-10'}>
        <div className={ajax ? undefined : 'modal-surface'}>
          <form action={url('admin/news/save')} method="POST" encType="multipart/form-data">
            <input type="hidden" name="id" value={news.id ?? ''} />
            <div className="row g-4">
              <div className="col-lg-4">
                <div className="modal-section h-100">
                  <div className="modal-section-title">
                    <i className="bi bi-image"></i> <span>{t('image')}</span>
                  </div>
                  <div className="modal-preview mb-3">
                    {news.image ? (
                      <>
                        <img src={upload('news', news.image)} className="w-100" style={{ height: '170px', objectFit: 'cover' }} />
                      </>
                    ) : (
                      <>
                        <div className="placeholder-frame bg-light d-flex align-items-center justify-content-center" style={{ height: '170px' }}>
                          <i className="bi bi-image display-5 text-secondary"></i>
                        </div>
                      </>
                    )}
                  </div>
                  <input type="file" name="image" className="form-control form-control-sm mb-3" required={isNew} /> <label className="form-label fw-bold">{t('status')}</label>{' '}
                  <select name="status" className="form-select" defaultValue={news.status}>
                    <option value="published">{t('published')}</option>
                    <option value="draft">{t('draft')}</option>
                  </select>
                </div>
              </div>
              <div className="col-lg-8">
                <div className="modal-section h-100">
                  <div className="modal-section-title">
                    <i className="bi bi-pencil-square"></i> <span>{t('content')}</span>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('title')}</label>{' '}
                    <input type="text" name="title_ar" className="form-control form-control-lg" defaultValue={ar.title ?? ''} placeholder={t('enter_title')} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('message')}</label>
                    <textarea name="content_ar" className="form-control tinymce" rows={12} placeholder={t('enter_content')} defaultValue={ar.content ?? ''}></textarea>
                  </div>
                  <div className="alert alert-info border-0 rounded-4 small mb-0">
                    <i className="bi bi-info-circle me-2"></i>
                    {` ${t('auto_translate_notice')}`}
                  </div>
                </div>
              </div>
            </div>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-4 pt-3 border-top">
              <button type="button" className="btn btn-light px-4" data-bs-dismiss="modal">
                {t('cancel')}
              </button>{' '}
              <button type="submit" className="btn btn-primary px-5">
                {t('save')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
