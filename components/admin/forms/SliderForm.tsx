import { upload, url } from '@/lib/text';
import { t } from '../parts';
import type { FormProps } from './types';

export default function SliderForm({ record: slider, ar, isNew, ajax }: FormProps) {
  return (
    <div className={ajax ? undefined : 'row justify-content-center'}>
      <div className={ajax ? 'col-12' : 'col-lg-10'}>
        <div className={ajax ? undefined : 'modal-surface'}>
          <form action={url('admin/sliders/save')} method="POST" encType="multipart/form-data">
            <input type="hidden" name="id" value={slider.id ?? ''} />
            <div className="row g-4">
              <div className="col-lg-4">
                <div className="modal-section h-100">
                  <div className="modal-section-title">
                    <i className="bi bi-image"></i>
                    <span>{t('image')}</span>
                  </div>
                  <div className="modal-preview mb-3">
                    <div className="slider-focus-picker" data-slider-focus-picker style={{ height: '170px' }}>
                      <img
                        src={slider.image ? upload('sliders', slider.image) : ''}
                        className={`w-100 slider-focus-image ${slider.image ? '' : 'd-none'}`}
                        style={{ height: '170px', objectFit: 'cover', objectPosition: (slider.image_focus_x ?? 50) + '% ' + (slider.image_focus_y ?? 50) + '%' }}
                        data-focus-image
                        alt=""
                      />
                      <div className={`placeholder-frame bg-light d-flex align-items-center justify-content-center ${slider.image ? 'd-none' : ''}`} data-focus-placeholder>
                        <i className="bi bi-image display-5 text-secondary"></i>
                      </div>
                      <div className="slider-focus-marker" data-focus-marker></div>
                    </div>
                  </div>
                  <input type="file" name="image" className="form-control form-control-sm mb-3" required={isNew} />{' '}
                  <input type="hidden" name="image_focus_x" value={slider.image_focus_x ?? 50} data-focus-x />{' '}
                  <input type="hidden" name="image_focus_y" value={slider.image_focus_y ?? 50} data-focus-y />
                  <div className="form-text mb-3">{t('click_image_to_choose_focus')}</div>
                  <label className="form-label fw-bold">{t('call_to_action_link')}</label>{' '}
                  <input type="url" name="link" className="form-control" defaultValue={slider.link ?? ''} placeholder="https://..." />
                </div>
              </div>
              <div className="col-lg-8">
                <div className="modal-section h-100">
                  <div className="modal-section-title">
                    <i className="bi bi-display"></i>
                    <span>{t('content')}</span>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('title')}</label>{' '}
                    <input type="text" name="title_ar" className="form-control form-control-lg" defaultValue={ar.title ?? ''} placeholder={t('enter_title')} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('subtitle')}</label>
                    <textarea name="subtitle_ar" className="form-control" rows={4} placeholder={t('enter_subtitle')} defaultValue={ar.subtitle ?? ''}></textarea>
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
