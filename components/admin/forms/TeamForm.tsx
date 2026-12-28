import { upload, url } from '@/lib/text';
import { t } from '../parts';
import type { FormProps } from './types';

export default function TeamForm({ record: member, ar, isNew, ajax }: FormProps) {
  return (
    <div className={ajax ? undefined : 'row justify-content-center'}>
      <div className={ajax ? 'col-12' : 'col-lg-10'}>
        <div className={ajax ? undefined : 'modal-surface'}>
          <form action={url('admin/team/save')} method="POST" encType="multipart/form-data">
            <input type="hidden" name="id" value={member.id ?? ''} />
            <div className="row g-4">
              <div className="col-lg-4">
                <div className="modal-section h-100 text-center">
                  <div className="modal-section-title justify-content-center">
                    <i className="bi bi-person-circle"></i>
                    <span>{t('image')}</span>
                  </div>
                  <div className="modal-preview mb-3">
                    {member.image ? (
                      <>
                        <img src={upload('team', member.image)} className="rounded-circle mx-auto" width={170} height={170} style={{ objectFit: 'cover' }} />
                      </>
                    ) : (
                      <>
                        <div
                          className="placeholder-frame bg-light d-flex align-items-center justify-content-center mx-auto rounded-circle"
                          style={{ width: '170px', height: '170px' }}
                        >
                          <i className="bi bi-person-plus display-5 text-secondary"></i>
                        </div>
                      </>
                    )}
                  </div>
                  <input type="file" name="image" className="form-control form-control-sm mb-3" required={isNew} />
                </div>
              </div>
              <div className="col-lg-8">
                <div className="modal-section h-100">
                  <div className="modal-section-title">
                    <i className="bi bi-person-circle"></i>
                    <span>{t('content')}</span>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('title')}</label>{' '}
                    <input type="text" name="name_ar" className="form-control form-control-lg" defaultValue={ar.name ?? ''} placeholder="أدخل اسم العضو هنا..." required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('field')}</label>{' '}
                    <input type="text" name="position_ar" className="form-control" defaultValue={ar.position ?? ''} placeholder="أدخل المسمى الوظيفي هنا..." required />
                  </div>
                  <div className="modal-section-title mt-2">
                    <i className="bi bi-share"></i>
                    <span>{t('social_links')}</span>
                  </div>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="bi bi-linkedin text-primary"></i>
                        </span>{' '}
                        <input type="url" name="linkedin" className="form-control border-start-0" placeholder={t('linkedin_url')} defaultValue={member.linkedin ?? ''} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="bi bi-twitter-x text-dark"></i>
                        </span>{' '}
                        <input type="url" name="twitter" className="form-control border-start-0" placeholder={t('twitter_url')} defaultValue={member.twitter ?? ''} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="bi bi-facebook text-primary"></i>
                        </span>{' '}
                        <input type="url" name="facebook" className="form-control border-start-0" placeholder={t('facebook_url')} defaultValue={member.facebook ?? ''} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="bi bi-instagram text-danger"></i>
                        </span>{' '}
                        <input type="url" name="instagram" className="form-control border-start-0" placeholder={t('instagram_url')} defaultValue={member.instagram ?? ''} />
                      </div>
                    </div>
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
