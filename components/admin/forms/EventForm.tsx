import { Fragment } from 'react';
import { sqlNow } from '@/lib/request';
import { upload, url } from '@/lib/text';
import { t } from '../parts';
import type { FormProps } from './types';

export default function EventForm({ record: event, ar, isNew, ajax, old, cities }: FormProps) {
  const cityId = old.location ?? cities.find((city) => city.name === event.location)?.id ?? '';
  return (
    <div className={ajax ? undefined : 'row justify-content-center'}>
      <div className={ajax ? 'col-12' : 'col-lg-10'}>
        <div className={ajax ? undefined : 'modal-surface'}>
          <form action={url('admin/events/save')} method="POST" encType="multipart/form-data">
            <input type="hidden" name="id" value={event.id ?? ''} />
            <div className="row g-4">
              <div className="col-lg-4">
                <div className="modal-section h-100">
                  <div className="modal-section-title">
                    <i className="bi bi-image"></i>
                    <span>{t('image')}</span>
                  </div>
                  <div className="modal-preview mb-3">
                    {event.image ? (
                      <>
                        <img src={upload('events', event.image)} className="w-100" style={{ height: '170px', objectFit: 'cover' }} />
                      </>
                    ) : (
                      <>
                        <div className="placeholder-frame bg-light d-flex align-items-center justify-content-center" style={{ height: '170px' }}>
                          <i className="bi bi-image display-5 text-secondary"></i>
                        </div>
                      </>
                    )}
                  </div>
                  <input type="file" name="image" className="form-control form-control-sm mb-3" required={isNew} /> <label className="form-label fw-bold">{t('date')}</label>{' '}
                  <input
                    type="datetime-local"
                    name="event_date"
                    className="form-control mb-3"
                    defaultValue={old.event_date ?? (event.event_date ?? sqlNow()).slice(0, 16).replace(' ', 'T')}
                    required
                  />{' '}
                  <label className="form-label fw-bold">{t('city')}</label>{' '}
                  <select name="location" className="form-select" required defaultValue={cityId}>
                    <option value="">{t('choose_city')}</option>
                    {cities.map((city, i1) => (
                      <Fragment key={i1}>
                        <option value={city.id}>{city.name}</option>
                      </Fragment>
                    ))}
                  </select>
                </div>
              </div>
              <div className="col-lg-8">
                <div className="modal-section h-100">
                  <div className="modal-section-title">
                    <i className="bi bi-calendar-event"></i>
                    <span>{t('content')}</span>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('title')}</label>{' '}
                    <input type="text" name="name_ar" className="form-control form-control-lg" defaultValue={ar.title ?? ''} placeholder="أدخل عنوان الفعالية هنا..." required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('message')}</label>
                    <textarea name="details_ar" className="form-control tinymce" rows={12} placeholder="أدخل تفاصيل الفعالية هنا..." defaultValue={ar.details ?? ''}></textarea>
                  </div>
                  <div className="alert alert-info border-0 rounded-4 small mb-0">
                    <i className="bi bi-info-circle me-2"></i> سيتم ترجمة المحتوى تلقائياً إلى الإنجليزية لصفحات الموقع.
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
