import { Fragment } from 'react';
import { displayName } from '@/lib/admin/auth';
import { rows } from '@/lib/admin/db';
import { readFlash } from '@/lib/flash';
import { getSite, primaryColor } from '@/lib/site';
import { avatar, url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { PageAlert, t } from '@/components/admin/parts';

export default async function Page() {
  const admins = await rows("SELECT * FROM users WHERE role = 'admin' ORDER BY created_at DESC, id");
  const [site, flash] = await Promise.all([getSite(), readFlash()]);
  return (
    <Panel title={t('manage_admins')}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <div className="bg-primary bg-opacity-10 p-3 rounded-4 me-3">
            <i className="bi bi-person-gear text-primary fs-3"></i>
          </div>
          <div>
            <h3 className="fw-bold mb-0">{t('manage_admins')}</h3>
            <p className="text-muted small mb-0">{t('portal_access')}</p>
          </div>
        </div>
        <a href={url('admin/admins/new')} className="btn btn-primary ajax-form rounded-pill px-4 shadow-sm" title={t('add_admin')}>
          {' '}
          <i className="bi bi-person-plus me-2"></i>
          {` ${t('add_admin')} `}
        </a>
      </div>
      <PageAlert type="success" text={flash.success} />
      <PageAlert type="danger" text={flash.error} />
      {admins.length > 0 ? (
        <>
          <div className="row g-4">
            {admins.map((admin, i1) => (
              <Fragment key={i1}>
                <div className="col-md-6 col-xl-4">
                  <div className="card h-100 border-0 shadow-sm rounded-5 overflow-hidden hover-lift bg-white">
                    <div className="p-4 pb-3 text-center position-relative">
                      <div className="position-relative d-inline-flex">
                        <img
                          src={avatar(admin.avatar_path, displayName(admin), primaryColor(site), '&size=256')}
                          alt={displayName(admin)}
                          className="rounded-circle shadow-sm border border-4 border-white"
                          style={{ width: '108px', height: '108px', objectFit: 'cover' }}
                        />{' '}
                        <span className="position-absolute bottom-0 end-0 translate-middle badge rounded-pill bg-primary shadow-sm px-2 py-2">
                          {' '}
                          <i className="bi bi-shield-check"></i>{' '}
                        </span>
                      </div>
                      <h5 className="fw-bold mt-3 mb-1">{displayName(admin)}</h5>
                      <p className="text-muted small mb-0">{`@${admin.username ?? '-'}`}</p>
                    </div>
                    <div className="card-body pt-0 px-4 pb-4">
                      <div className="d-flex flex-column gap-3">
                        <div className="d-flex align-items-start gap-3">
                          <div className="bg-primary bg-opacity-10 rounded-4 p-2 text-primary">
                            <i className="bi bi-envelope"></i>
                          </div>
                          <div className="flex-grow-1">
                            <div className="text-muted small fw-semibold">{t('admin_email')}</div>
                            <div className="fw-semibold text-break">{admin.email ?? '-'}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="card-footer bg-transparent border-top-0 px-4 pb-4 pt-0">
                      <div className="d-flex gap-2 align-items-center">
                        <form action={url('admin/admins/delete/' + admin.id)} method="post" className="flex-shrink-0">
                          <button
                            type="submit"
                            className="btn btn-soft-danger rounded-circle p-2 d-inline-flex align-items-center justify-content-center"
                            data-confirm={t('confirm_delete')}
                            title={t('delete')}
                            aria-label={t('delete')}
                          >
                            {' '}
                            <i className="bi bi-trash"></i>{' '}
                          </button>
                        </form>
                        <a href={url('admin/admins/edit/' + admin.id)} className="btn btn-soft-primary rounded-pill flex-grow-1 ajax-form">
                          {' '}
                          <i className="bi bi-pencil-square me-1"></i>
                          {` ${t('edit')} `}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="empty-state">
            <div className="empty-state-icon">
              <i className="bi bi-person-gear"></i>
            </div>
            <h3 className="fw-bold">{t('no_records')}</h3>
            <p className="text-muted mb-4">{t('add_admin')}</p>
            <a href={url('admin/admins/new')} className="btn btn-primary rounded-pill px-4 ajax-form">
              {' '}
              <i className="bi bi-plus-lg me-2"></i>
              {` ${t('add_admin')} `}
            </a>
          </div>
        </>
      )}
    </Panel>
  );
}
