import { url } from '@/lib/text';
import { t } from '../parts';
import type { FormProps } from './types';

export default function SponsorForm({ record: sponsor, ajax, sponsors, old }: FormProps) {
  const logoPath = old.logo_path ?? sponsor.logo_path ?? '';
  return (
    <div className={ajax ? undefined : 'row justify-content-center'}>
      <div className={ajax ? 'col-12' : 'col-lg-10'}>
        <div className={ajax ? undefined : 'modal-surface'}>
          <form action={url('admin/sponsors/save')} method="POST" encType="multipart/form-data">
            <input type="hidden" name="id" value={sponsor.id ?? ''} />
            <div className="row g-4">
              <div className="col-lg-4">
                <div className="modal-section h-100 text-center">
                  <div className="modal-section-title justify-content-center">
                    <i className="bi bi-image"></i>
                    <span>{t('sponsor_logo')}</span>
                  </div>
                  <div className="modal-preview mb-3">
                    <img
                      id="logoPathPreview"
                      src={logoPath !== '' ? url(logoPath) : 'https://via.placeholder.com/600x400?text=Sponsor'}
                      className={`img-fluid rounded-4 mx-auto ${logoPath === '' ? 'opacity-50' : ''}`}
                      style={{ maxHeight: '220px', objectFit: 'contain' }}
                    />
                  </div>
                  <div className="input-group mb-3">
                    <input
                      type="text"
                      id="logoPathInput"
                      name="logo_path"
                      className="form-control rounded-start-4 p-3"
                      defaultValue={logoPath}
                      placeholder="https://... or /uploads/..."
                    />{' '}
                    <button type="button" className="btn btn-outline-primary rounded-end-4" data-media-picker-target="logoPathInput" data-media-picker-preview="logoPathPreview">
                      {' '}
                      <i className="bi bi-images me-2"></i>
                      {`${t('media_library')} `}
                    </button>
                  </div>
                  <small className="text-muted d-block mb-3">{t('choose_sponsor_logo')}</small>
                </div>
              </div>
              <div className="col-lg-8">
                <div className="modal-section h-100">
                  <div className="modal-section-title">
                    <i className="bi bi-award"></i>
                    <span>{t('content')}</span>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('title')}</label>{' '}
                    <input type="text" name="name" className="form-control form-control-lg" defaultValue={sponsor.name ?? ''} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('website')}</label>{' '}
                    <input type="url" name="website_url" className="form-control" defaultValue={sponsor.website_url ?? ''} placeholder="https://..." />
                  </div>
                  <div className="form-check form-switch mt-4">
                    <input className="form-check-input" type="checkbox" role="switch" id="isActive" name="is_active" value="1" defaultChecked={sponsor.is_active} />{' '}
                    <label className="form-check-label fw-semibold" htmlFor="isActive">
                      {t('active')}
                    </label>
                  </div>
                  <div className="alert alert-info border-0 rounded-4 small mt-4 mb-0">
                    <i className="bi bi-info-circle me-2"></i>
                    {t('sponsor_save_note')}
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
