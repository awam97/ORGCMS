import { Fragment } from 'react';
import { displayName, requireAdmin } from '@/lib/admin/auth';
import { dashboard } from '@/lib/admin/queries';
import { getSite, primaryColor } from '@/lib/site';
import { avatar, upload, url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { DashboardCounter, DashboardSection, day, t } from '@/components/admin/parts';

export default async function Page() {
  const admin = await requireAdmin();
  const site = await getSite();
  const { stats, recentUsers, recentNews, recentProjects, recentEvents } = await dashboard();
  return (
    <Panel title={t('dashboard')}>
      <div className="admin-table-container mb-4">
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
          <div>
            <h2 className="fw-black mb-1">{`مرحباً ${displayName(admin)}`}</h2>
          </div>
          <a href={url('admin/profile')} className="btn btn-primary rounded-pill px-4 py-3">
            {' '}
            <i className="bi bi-person-circle me-2"></i>
            {` ${t('profile')} `}
          </a>
        </div>
      </div>
      <div className="row g-4 mb-4">
        <div className="col-6 col-md-2">
          <DashboardCounter icon="bi-newspaper" label={t('total_news')} value={stats.news} style="bg-soft-primary" />
        </div>
        <div className="col-6 col-md-2">
          <DashboardCounter icon="bi-folder" label={t('total_projects')} value={stats.projects} style="bg-soft-success" />
        </div>
        <div className="col-6 col-md-2">
          <DashboardCounter icon="bi-calendar-event" label={t('total_events')} value={stats.events} style="bg-soft-warning" />
        </div>
        <div className="col-6 col-md-2">
          <DashboardCounter icon="bi-people" label={t('total_team')} value={stats.team} style="bg-soft-info" />
        </div>
        <div className="col-6 col-md-2">
          <DashboardCounter icon="bi-people" label={t('total_visitors')} value={stats.visitors} style="bg-soft-info" />
        </div>
        <div className="col-6 col-md-2">
          <DashboardCounter icon="bi-arrow-repeat" label={t('total_visits')} value={stats.visits} style="bg-soft-warning" />
        </div>
      </div>
      <div className="row g-4">
        <div className="col-md-6">
          <DashboardSection title="آخر المستخدمين" icon="bi-person-check">
            {recentUsers.map((user, i1) => (
              <Fragment key={i1}>
                <div className="dashboard-entry d-flex align-items-center gap-3">
                  <img
                    src={avatar(user.avatar_path, displayName(user), primaryColor(site), '&size=128')}
                    alt={displayName(user)}
                    className="rounded-circle flex-shrink-0"
                    style={{ width: '44px', height: '44px', objectFit: 'cover' }}
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="dashboard-entry-title text-truncate mb-1">{displayName(user)}</div>
                    <div className="dashboard-entry-meta text-truncate">{user.email ?? '-'}</div>
                  </div>
                </div>
              </Fragment>
            ))}
            {recentUsers.length === 0 ? (
              <>
                <div className="dashboard-entry-meta">لا توجد سجلات</div>
              </>
            ) : null}
          </DashboardSection>
        </div>
        <div className="col-md-6">
          <DashboardSection title="آخر الأخبار" icon="bi-newspaper">
            {recentNews.map((item, i2) => (
              <Fragment key={i2}>
                <div className="dashboard-entry d-flex align-items-center gap-3">
                  <img
                    src={item.image ? upload('news', item.image) : 'https://via.placeholder.com/96x96?text=News'}
                    alt={item.title ?? '-'}
                    className="dashboard-thumb flex-shrink-0"
                    data-fallback="https://via.placeholder.com/96x96?text=News"
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="dashboard-entry-title text-truncate mb-1">{item.title ?? '-'}</div>
                    <div className="dashboard-entry-meta">{item.created_at ? day(item.created_at) : '-'}</div>
                  </div>
                </div>
              </Fragment>
            ))}
            {recentNews.length === 0 ? (
              <>
                <div className="dashboard-entry-meta">لا توجد سجلات</div>
              </>
            ) : null}
          </DashboardSection>
        </div>
        <div className="col-md-6">
          <DashboardSection title="آخر المشاريع" icon="bi-folder">
            {recentProjects.map((item, i3) => (
              <Fragment key={i3}>
                <div className="dashboard-entry d-flex align-items-center gap-3">
                  <img
                    src={item.image ? upload('projects', item.image) : 'https://via.placeholder.com/96x96?text=Project'}
                    alt={item.title ?? '-'}
                    className="dashboard-thumb flex-shrink-0"
                    data-fallback="https://via.placeholder.com/96x96?text=Project"
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="dashboard-entry-title text-truncate mb-1">{item.title ?? '-'}</div>
                    <div className="dashboard-entry-meta">{item.status ?? '-'}</div>
                  </div>
                </div>
              </Fragment>
            ))}
            {recentProjects.length === 0 ? (
              <>
                <div className="dashboard-entry-meta">لا توجد سجلات</div>
              </>
            ) : null}
          </DashboardSection>
        </div>
        <div className="col-md-6">
          <DashboardSection title="آخر الفعاليات" icon="bi-calendar3">
            {recentEvents.map((item, i4) => (
              <Fragment key={i4}>
                <div className="dashboard-entry d-flex align-items-center gap-3">
                  <img
                    src={item.image ? upload('events', item.image) : 'https://via.placeholder.com/96x96?text=Event'}
                    alt={item.title ?? '-'}
                    className="dashboard-thumb flex-shrink-0"
                    data-fallback="https://via.placeholder.com/96x96?text=Event"
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="dashboard-entry-title text-truncate mb-1">{item.title ?? '-'}</div>
                    <div className="dashboard-entry-meta">{item.event_date ? item.event_date.slice(0, 16) : '-'}</div>
                  </div>
                </div>
              </Fragment>
            ))}
            {recentEvents.length === 0 ? (
              <>
                <div className="dashboard-entry-meta">لا توجد سجلات</div>
              </>
            ) : null}
          </DashboardSection>
        </div>
      </div>
    </Panel>
  );
}
