import { url } from '@/lib/text';
import { t } from '../parts';
import type { FormProps } from './types';

export default function AdminForm({ record: admin, isNew, ajax, title }: FormProps) {
  return (
    <div className={ajax ? undefined : 'row justify-content-center'}>
      <div className={ajax ? 'col-12' : 'col-lg-8'}>
        <div className={ajax ? undefined : 'modal-surface'}>
          <form action={url('admin/admins/save')} method="POST">
            <input type="hidden" name="id" value={admin.id ?? ''} />
            <div className="mb-4">
              <div className="modal-section-title">
                <i className="bi bi-shield-lock"></i> <span>{title}</span>
              </div>
              <p className="text-muted small mb-0">{t('portal_access')}</p>
            </div>
            <div className="modal-section">
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label fw-bold">Display name</label>{' '}
                  <input
                    type="text"
                    name="display_name"
                    className="form-control form-control-lg"
                    defaultValue={admin.display_name ?? ''}
                    placeholder="Shown across the dashboard"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">{t('admin_name')}</label>{' '}
                  <input type="text" name="username" className="form-control form-control-lg" defaultValue={admin.username ?? ''} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">{t('admin_email')}</label>{' '}
                  <input type="email" name="email" className="form-control form-control-lg" defaultValue={admin.email ?? ''} required />
                </div>
                <div className="col-12">
                  <div className="modal-section-title mt-2">
                    <i className="bi bi-shield-check"></i> <span>{t('security_settings')}</span>
                  </div>
                  <div className="alert alert-warning border-0 rounded-4 mb-3">
                    <strong>Note:</strong>
                    {` ${t('admin_password_help')}`}
                  </div>
                  <label className="form-label fw-bold">{t('admin_password')}</label>{' '}
                  <input type="password" name="password" className="form-control form-control-lg" required={isNew} />
                  <div className="form-text">{t('admin_password_help')}</div>
                </div>
                <div className="col-12">
                  <ul className="list-unstyled small mb-0 text-muted d-grid gap-2">
                    <li>
                      <i className="bi bi-check2-circle text-success me-2"></i>
                      {`${t('username')} + ${t('admin_email')}`}
                    </li>
                    <li>
                      <i className="bi bi-check2-circle text-success me-2"></i>
                      {`${t('password')} ${t('reset_password')}`}
                    </li>
                  </ul>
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
