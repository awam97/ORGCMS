import { requireAdmin } from '@/lib/admin/auth';
import { readFlash } from '@/lib/flash';
import { getSite, primaryColor } from '@/lib/site';
import { avatar, url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { PageAlert, t } from '@/components/admin/parts';

export default async function Page() {
  const [admin, site, flash] = await Promise.all([requireAdmin(), getSite(), readFlash()]);
  const old = (name: string, value: string) => flash.old?.[name] ?? value;
  return (
    <Panel title={t('profile')}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <div className="bg-primary bg-opacity-10 p-3 rounded-4 me-3">
            <i className="bi bi-person-circle text-primary fs-3"></i>
          </div>
          <div>
            <h3 className="fw-bold mb-0">{t('profile')}</h3>
            <p className="text-muted small mb-0">{t('profile_desc')}</p>
          </div>
        </div>
      </div>
      <PageAlert type="success" text={flash.success} />
      <PageAlert type="danger" text={flash.error} />
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-5 p-4 text-center">
            <img
              src={avatar(admin.avatar_path, admin.username, primaryColor(site), '&size=256')}
              alt={admin.username}
              className="rounded-circle mx-auto mb-3"
              style={{ width: '160px', height: '160px', objectFit: 'cover' }}
            />
            <h4 className="fw-bold mb-1">{admin.username}</h4>
            <p className="text-muted mb-0">{admin.email}</p>
          </div>
        </div>
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-5 p-4 mb-4">
            <form action={url('admin/profile')} method="post" encType="multipart/form-data">
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label fw-bold">الاسم الظاهر</label>{' '}
                  <input type="text" name="display_name" className="form-control rounded-4 p-3" defaultValue={old('display_name', admin.display_name ?? admin.username)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">{t('username')}</label>{' '}
                  <input type="text" name="username" className="form-control rounded-4 p-3" defaultValue={old('username', admin.username)} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">{t('admin_email')}</label>{' '}
                  <input type="email" name="email" className="form-control rounded-4 p-3" defaultValue={old('email', admin.email)} required />
                </div>
                <div className="col-12">
                  <label className="form-label fw-bold">{t('profile_picture')}</label> <input type="file" name="avatar" className="form-control rounded-4 p-3" accept="image/*" />
                  <div className="form-text">{t('profile_picture_help')}</div>
                </div>
              </div>
              <div className="d-flex justify-content-end mt-4">
                <button type="submit" className="btn btn-primary rounded-pill px-5 py-3">
                  {' '}
                  <i className="bi bi-save me-2"></i>
                  {` ${t('save_profile')} `}
                </button>
              </div>
            </form>
          </div>
          <div className="card border-0 shadow-sm rounded-5 p-4">
            <div className="d-flex align-items-center mb-3">
              <div className="bg-danger bg-opacity-10 p-3 rounded-4 me-3">
                <i className="bi bi-shield-lock text-danger fs-4"></i>
              </div>
              <div>
                <h5 className="fw-bold mb-0">{t('change_password')}</h5>
                <p className="text-muted small mb-0">{t('change_password_desc')}</p>
              </div>
            </div>
            <form action={url('admin/profile')} method="post">
              <input type="hidden" name="username" value={old('username', admin.username)} />{' '}
              <input type="hidden" name="display_name" value={old('display_name', admin.display_name ?? admin.username)} />{' '}
              <input type="hidden" name="email" value={old('email', admin.email)} />
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-bold">{t('new_password')}</label>{' '}
                  <input type="password" name="new_password" className="form-control rounded-4 p-3" autoComplete="new-password" />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">{t('confirm_password')}</label>{' '}
                  <input type="password" name="new_password_confirm" className="form-control rounded-4 p-3" autoComplete="new-password" />
                </div>
              </div>
              <div className="d-flex justify-content-end mt-4">
                <button type="submit" className="btn btn-outline-danger rounded-pill px-5 py-3">
                  {' '}
                  <i className="bi bi-key me-2"></i>
                  {` ${t('change_password')} `}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Panel>
  );
}
