import { url } from '@/lib/text';
import { t } from '../parts';
import type { FormProps } from './types';

export default function CityForm({ record: city, isNew, ajax, title, old, cities }: FormProps) {
  return (
    <div className={ajax ? undefined : 'row justify-content-center'}>
      <div className={ajax ? 'col-12' : 'col-lg-8'}>
        <div className={ajax ? undefined : 'modal-surface'}>
          <form action={url('admin/cities/save')} method="POST">
            <input type="hidden" name="id" value={city.id ?? ''} />
            <div className="modal-section mb-4">
              <div className="modal-section-title">
                <i className="bi bi-geo-alt"></i> <span>{title}</span>
              </div>
              <p className="text-muted small mb-0">{t('manage_cities_desc')}</p>
            </div>
            <div className="modal-section">
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label fw-bold">{t('city_name')}</label>{' '}
                  <input type="text" name="name" className="form-control form-control-lg" defaultValue={old.name ?? city.name ?? ''} required />
                </div>
                <div className="col-12 d-flex align-items-end">
                  <div className="form-check form-switch mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="cityActive"
                      name="is_active"
                      value="1"
                      defaultChecked={isNew ? true : Boolean(city.is_active)}
                    />{' '}
                    <label className="form-check-label fw-semibold" htmlFor="cityActive">
                      {t('active')}
                    </label>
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
