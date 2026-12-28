import { Fragment } from 'react';
import { rows } from '@/lib/admin/db';
import { readFlash } from '@/lib/flash';
import { url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { PageAlert, day, t } from '@/components/admin/parts';

export default async function Page() {
  const [messages, applications] = await Promise.all([
    rows('SELECT * FROM contact_messages ORDER BY created_at DESC NULLS LAST, id'),
    rows('SELECT * FROM join_applications ORDER BY created_at DESC NULLS LAST, id'),
  ]);
  const flash = await readFlash();
  return (
    <Panel title={t('manage_messages')}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <div className="bg-primary bg-opacity-10 p-3 rounded-4 me-3">
            <i className="bi bi-chat-dots text-primary fs-3"></i>
          </div>
          <div>
            <h3 className="fw-bold mb-0">{t('manage_messages')}</h3>
            <p className="text-muted small mb-0">{`${messages.length + applications.length} ${t('total_items')}`}</p>
          </div>
        </div>
      </div>
      <div className="admin-table-container">
        <PageAlert type="success" text={flash.success} />
        <ul className="nav nav-pills mb-4 gap-2" id="pills-tab" role="tablist">
          <li className="nav-item" role="presentation">
            <button className="nav-link active rounded-pill px-4" id="pills-contact-tab" data-bs-toggle="pill" data-bs-target="#pills-contact" type="button" role="tab">
              {' '}
              <i className="bi bi-envelope me-2"></i>
              {` ${t('contact_messages')} `}
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button className="nav-link rounded-pill px-4" id="pills-join-tab" data-bs-toggle="pill" data-bs-target="#pills-join" type="button" role="tab">
              {' '}
              <i className="bi bi-person-plus me-2"></i>
              {` ${t('join_applications')} `}
            </button>
          </li>
        </ul>
        <div className="tab-content" id="pills-tabContent">
          <div className="tab-pane fade show active" id="pills-contact" role="tabpanel">
            <div className="table-responsive">
              <table className="table admin-table align-middle">
                <thead>
                  <tr>
                    <th>{t('sender')}</th>
                    <th>{t('subject')}</th>
                    <th>{t('message')}</th>
                    <th>{t('date')}</th>
                    <th className="text-center">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map((m, i1) => (
                    <Fragment key={i1}>
                      <tr>
                        <td>
                          <div className="fw-bold">{m.name}</div>
                          <div className="text-muted small">{m.email}</div>
                        </td>
                        <td>{m.subject}</td>
                        <td className="text-wrap" style={{ maxWidth: '300px' }}>
                          {m.message}
                        </td>
                        <td>{day(m.created_at)}</td>
                        <td className="text-center">
                          <form action={url('admin/messages/delete-contact/' + m.id)} method="post" className="d-inline">
                            <button type="submit" className="btn btn-sm btn-light rounded-circle" data-confirm={t('confirm_delete')}>
                              {' '}
                              <i className="bi bi-trash text-danger"></i>{' '}
                            </button>
                          </form>
                        </td>
                      </tr>
                    </Fragment>
                  ))}
                  {messages.length === 0 ? (
                    <>
                      <tr>
                        <td colSpan={5} className="text-center py-5">
                          <div className="py-4">
                            <i className="bi bi-envelope-x display-4 text-light mb-3"></i>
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
          <div className="tab-pane fade" id="pills-join" role="tabpanel">
            <div className="table-responsive">
              <table className="table admin-table align-middle">
                <thead>
                  <tr>
                    <th>{t('applicant')}</th>
                    <th>{t('phone')}</th>
                    <th>{t('field')}</th>
                    <th>{t('date')}</th>
                    <th className="text-center">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((a, i2) => (
                    <Fragment key={i2}>
                      <tr>
                        <td>
                          <div className="fw-bold">{a.name}</div>
                          <div className="text-muted small">{a.email}</div>
                        </td>
                        <td>{a.phone}</td>
                        <td>
                          <span className="badge bg-light text-dark border">{a.field ?? t('volunteer')}</span>
                        </td>
                        <td>{day(a.created_at)}</td>
                        <td className="text-center">
                          <form action={url('admin/messages/delete-join/' + a.id)} method="post" className="d-inline">
                            <button type="submit" className="btn btn-sm btn-light rounded-circle" data-confirm={t('confirm_delete')}>
                              {' '}
                              <i className="bi bi-trash text-danger"></i>{' '}
                            </button>
                          </form>
                        </td>
                      </tr>
                    </Fragment>
                  ))}
                  {applications.length === 0 ? (
                    <>
                      <tr>
                        <td colSpan={5} className="text-center py-5">
                          <div className="py-4">
                            <i className="bi bi-person-x display-4 text-light mb-3"></i>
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
        </div>
      </div>
    </Panel>
  );
}
