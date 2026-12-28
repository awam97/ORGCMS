import { Fragment } from 'react';
import { upload, url } from '@/lib/text';
import { t } from '../parts';
import type { FormProps } from './types';

export default function ProjectForm({ record: project, ar, isNew, ajax, old, cities, sponsors, selectedSponsorIds }: FormProps) {
  const cityId = old.location ?? cities.find((city) => city.name === project.location)?.id ?? '';
  return (
    <div className={ajax ? undefined : 'row justify-content-center'}>
      <div className={ajax ? 'col-12' : 'col-lg-10'}>
        <div className={ajax ? undefined : 'modal-surface'}>
          <form action={url('admin/projects/save')} method="POST" encType="multipart/form-data">
            <input type="hidden" name="id" value={project.id ?? ''} />
            <div className="row g-4">
              <div className="col-lg-4">
                <div className="modal-section h-100">
                  <div className="modal-section-title">
                    <i className="bi bi-image"></i>
                    <span>{t('image')}</span>
                  </div>
                  <div className="modal-preview mb-3">
                    {project.image ? (
                      <>
                        <img src={upload('projects', project.image)} className="w-100" style={{ height: '170px', objectFit: 'cover' }} />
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
                  <select name="status" className="form-select mb-3" defaultValue={project.status}>
                    <option value="ongoing">قيد التنفيذ</option>
                    <option value="completed">مكتمل</option>
                  </select>{' '}
                  <label className="form-label fw-bold d-block">{t('enrollment')}</label>
                  <div className="form-check form-switch mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="allow_enrollment"
                      name="allow_enrollment"
                      value="1"
                      defaultChecked={project.allow_enrollment}
                    />{' '}
                    <label className="form-check-label" htmlFor="allow_enrollment">
                      {t('allow_enrollment')}
                    </label>
                  </div>
                  <label className="form-label fw-bold">{t('category')}</label>{' '}
                  <input type="text" name="category" className="form-control mb-3" defaultValue={project.category ?? ''} placeholder="مثال: تمكين الشباب" required />{' '}
                  <label className="form-label fw-bold">{t('city')}</label>{' '}
                  <select name="location" className="form-select mb-3" required defaultValue={cityId}>
                    <option value="">{t('choose_city')}</option>
                    {cities.map((city, i1) => (
                      <Fragment key={i1}>
                        <option value={city.id}>{city.name}</option>
                      </Fragment>
                    ))}
                  </select>{' '}
                  <label className="form-label fw-bold">{`${t('date')} `}(البداية)</label>{' '}
                  <input type="date" name="start_date" className="form-control" defaultValue={old.start_date ?? project.start_date ?? ''} />
                  <div className="mt-3">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <label className="form-label fw-bold mb-0">{t('project_sponsors')}</label> <span className="text-muted small">{t('optional')}</span>
                    </div>
                    <div className="border rounded-4 p-3 bg-light" style={{ maxHeight: '280px', overflow: 'auto' }}>
                      {sponsors.length > 0 ? (
                        <>
                          <div className="row g-2">
                            {sponsors.map((sponsor, i2) => (
                              <Fragment key={i2}>
                                <div className="col-12">
                                  <label className="d-flex align-items-center gap-3 p-2 rounded-4 bg-white border mb-0 w-100">
                                    {' '}
                                    <input
                                      className="form-check-input m-0"
                                      type="checkbox"
                                      name="sponsor_ids[]"
                                      value={sponsor.id}
                                      defaultChecked={selectedSponsorIds.includes(sponsor.id)}
                                    />{' '}
                                    <img
                                      src={url(sponsor.logo_path)}
                                      alt={sponsor.name}
                                      style={{ width: '48px', height: '48px', objectFit: 'contain' }}
                                      className="rounded-3 bg-white border"
                                    />
                                    <div className="flex-grow-1">
                                      <div className="fw-semibold">{sponsor.name}</div>
                                      {!sponsor.is_active ? (
                                        <>
                                          <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle">{t('inactive')}</span>
                                        </>
                                      ) : null}
                                    </div>
                                  </label>
                                </div>
                              </Fragment>
                            ))}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-muted small">{t('no_sponsors')}</div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-8">
                <div className="modal-section h-100">
                  <div className="modal-section-title">
                    <i className="bi bi-pencil-square"></i>
                    <span>{t('general_info')}</span>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('title')}</label>{' '}
                    <input type="text" name="title_ar" className="form-control form-control-lg" defaultValue={ar.title ?? ''} placeholder="أدخل عنوان المشروع هنا..." required />
                  </div>
                  <div className="mb-0">
                    <label className="form-label fw-bold">{t('message')}</label>
                    <textarea
                      name="description_ar"
                      className="form-control tinymce"
                      rows={12}
                      placeholder="أدخل تفاصيل المشروع هنا..."
                      defaultValue={ar.description ?? ''}
                    ></textarea>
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
