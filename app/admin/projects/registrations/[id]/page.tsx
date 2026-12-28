import { Fragment } from 'react';
import { rows } from '@/lib/admin/db';
import { translated } from '@/lib/admin/queries';
import { redirectNotFound } from '@/lib/admin/redirect';
import { readFlash } from '@/lib/flash';
import { url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { PageAlert, day, t } from '@/components/admin/parts';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await translated('projects', Number(id));
  if (!project) return redirectNotFound('projects', 'project_not_found');
  const registrations = await rows('SELECT * FROM project_registrations WHERE project_id = ? ORDER BY created_at DESC NULLS LAST, id', [project.id]);
  const flash = await readFlash();
  return (
    <Panel title={t('project_registrations')}>
      <div className="admin-table-container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-1">{t('project_registrations')}</h3>
            <div className="text-muted small">
              {`${project.title} `}
              {project.allow_enrollment ? (
                <>
                  {' '}
                  <span className="badge bg-success ms-2">{t('registration_open')}</span>{' '}
                </>
              ) : (
                <>
                  {' '}
                  <span className="badge bg-secondary ms-2">{t('registration_closed')}</span>
                </>
              )}
            </div>
          </div>
          <a href={url('admin/projects')} className="btn btn-light rounded-pill px-4">
            {' '}
            <i className="bi bi-arrow-right"></i>
            {` ${t('back')} `}
          </a>
        </div>
        <PageAlert type="success" text={flash.success} />
        <PageAlert type="danger" text={flash.error} />
        <div className="table-responsive">
          <table className="table admin-table align-middle">
            <thead>
              <tr>
                <th>{t('applicant')}</th>
                <th>{t('phone')}</th>
                <th>{t('city')}</th>
                <th>{t('reason_to_participate')}</th>
                <th>{t('date')}</th>
                <th className="text-center">{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((r, i1) => (
                <Fragment key={i1}>
                  <tr>
                    <td>
                      <div className="fw-bold">{r.name}</div>
                      <div className="text-muted small">{r.email}</div>
                    </td>
                    <td>{r.phone ?? ''}</td>
                    <td>{r.city ?? ''}</td>
                    <td className="text-wrap" style={{ maxWidth: '360px' }}>
                      {r.message ?? ''}
                    </td>
                    <td>{r.created_at ? day(r.created_at) : ''}</td>
                    <td className="text-center">
                      <form action={url('admin/projects/registrations/delete/' + r.id)} method="post" className="d-inline">
                        <button type="submit" className="btn btn-sm btn-light rounded-circle" data-confirm={t('confirm_delete')}>
                          {' '}
                          <i className="bi bi-trash text-danger"></i>{' '}
                        </button>
                      </form>
                    </td>
                  </tr>
                </Fragment>
              ))}
              {registrations.length === 0 ? (
                <>
                  <tr>
                    <td colSpan={6} className="text-center py-5">
                      <div className="py-4">
                        <i className="bi bi-inbox display-4 text-light mb-3"></i>
                        <p className="text-muted mb-0">{t('no_records')}</p>
                      </div>
                    </td>
                  </tr>
                </>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </Panel>
  );
}
