import { Fragment } from 'react';
import { visitsByAddress } from '@/lib/admin/queries';
import { numberFormat } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { t } from '@/components/admin/parts';

export default async function Page() {
  const visitGroups = await visitsByAddress();
  return (
    <Panel title={t('visit_logs')}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <div className="bg-primary bg-opacity-10 p-3 rounded-4 me-3">
            <i className="bi bi-geo-alt text-primary fs-3"></i>
          </div>
          <div>
            <h3 className="fw-bold mb-0">{t('visit_logs')}</h3>
            <p className="text-muted small mb-0">{t('visit_logs_desc')}</p>
          </div>
        </div>
      </div>
      <div className="card border-0 shadow-sm rounded-5 overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>{t('ip_address')}</th>
                <th>{t('total_visits')}</th>
                <th>{t('last_seen')}</th>
                <th>{t('visited_pages')}</th>
              </tr>
            </thead>
            <tbody>
              {visitGroups.length > 0 ? (
                <>
                  {visitGroups.map((group, i1) => (
                    <Fragment key={i1}>
                      <tr>
                        <td>
                          <code className="text-dark">{group.ip_address ?? '-'}</code>
                        </td>
                        <td>{numberFormat(group.total_hits ?? 0)}</td>
                        <td>{group.last_seen_at ? group.last_seen_at : '-'}</td>
                        <td className="text-wrap" style={{ maxWidth: '420px' }}>
                          {group.visited_pages ?? '-'}
                        </td>
                      </tr>
                    </Fragment>
                  ))}
                </>
              ) : (
                <>
                  <tr>
                    <td colSpan={4} className="text-center text-muted py-5">
                      {t('no_records')}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Panel>
  );
}
