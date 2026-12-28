import { Fragment } from 'react';
import { listTranslated } from '@/lib/admin/queries';
import { upload, url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { AddLink, EmptyState, PageHero, PlainCard, t } from '@/components/admin/parts';

export default async function Page() {
  const team = await listTranslated('team');
  const initials = (name: string | null) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name ?? '')}&background=random&color=fff&size=128`;
  return (
    <Panel title={t('manage_team')} scripts={<script src="/assets/js/admin-sort.js" />}>
      <PageHero icon="bi-people" title={t('manage_team')} description={`${team.length} ${t('team_members_total')}`}>
        <AddLink href="admin/team/new" label={t('add_new')} icon="bi-person-plus" />
      </PageHero>
      <div className="row g-4" id="teamGrid" data-sort-url="/admin/team/reorder">
        {team.map((member, i1) => (
          <Fragment key={i1}>
            <div className="col-md-6 col-lg-4 col-xl-3 team-item" data-sort-id={member.id} draggable>
              <PlainCard className="card position-relative h-100 border-0 shadow-sm rounded-5 overflow-hidden text-center p-4 hover-lift bg-white team-card">
                <div className="position-absolute top-0 start-0 m-3 z-3">
                  <span className="badge rounded-pill text-white px-3 py-2 shadow-sm" style={{ backgroundColor: 'rgba(51, 51, 51, 0.5)' }}>
                    {' '}
                    <i className="bi bi-grip-vertical me-1"></i>
                    {`${t('drag_to_reorder')} `}
                  </span>
                </div>
                <div className="text-center">
                  <div className="mb-4 mx-auto position-relative" style={{ width: '140px', height: '140px' }}>
                    <div className="position-absolute top-0 start-0 w-100 h-100 rounded-circle border border-primary border-2 opacity-25 animate-spin-slow"></div>
                    <img
                      src={member.image ? upload('team', member.image) : initials(member.name)}
                      alt={member.name ?? ''}
                      className="rounded-circle shadow-lg border border-4 border-white w-100 h-100 position-relative"
                      style={{ objectFit: 'cover', zIndex: 2 }}
                      data-fallback={initials(member.name)}
                    />
                  </div>
                  <h5 className="fw-bold mb-1">{member.name}</h5>
                  <p className="text-primary small fw-semibold mb-3">{member.position}</p>
                  <div className="d-flex justify-content-center gap-3 mb-4">
                    {member.linkedin ? (
                      <>
                        <a href={member.linkedin} className="social-icon-btn">
                          <i className="bi bi-linkedin"></i>
                        </a>{' '}
                      </>
                    ) : null}{' '}
                    {member.twitter ? (
                      <>
                        {' '}
                        <a href={member.twitter} className="social-icon-btn">
                          <i className="bi bi-twitter-x"></i>
                        </a>
                      </>
                    ) : null}
                  </div>
                  <div className="d-flex justify-content-center gap-2 pt-3 border-top align-items-center">
                    <form action={url('admin/team/delete/' + member.id)} method="post" className="flex-shrink-0">
                      <button
                        type="submit"
                        className="btn btn-sm btn-soft-danger rounded-circle p-2 d-inline-flex align-items-center justify-content-center"
                        data-confirm={t('confirm_delete')}
                        title={t('delete')}
                        aria-label={t('delete')}
                      >
                        {' '}
                        <i className="bi bi-trash"></i>{' '}
                      </button>
                    </form>
                    <a href={url('admin/team/edit/' + member.id)} className="btn btn-sm btn-soft-primary rounded-pill px-3 ajax-form">
                      {' '}
                      <i className="bi bi-pencil-square"></i>
                      {` ${t('edit')} `}
                    </a>
                  </div>
                </div>
              </PlainCard>
            </div>
          </Fragment>
        ))}
        {team.length === 0 ? (
          <>
            <div className="col-12">
              <EmptyState icon="bi-people" title="لا يوجد أعضاء فريق" message="لا يوجد أعضاء فريق لعرضهم حالياً." addHref="admin/team/new" addIcon="bi-person-plus" />
            </div>
          </>
        ) : null}
      </div>
      <style
        dangerouslySetInnerHTML={{
          __html: `
.team-item {
    cursor: grab;
}
.team-item:active {
    cursor: grabbing;
}
.team-item.dragging {
    opacity: .55;
}
.team-item.drag-over .team-card {
    outline: 2px dashed var(--primary-color);
    outline-offset: 4px;
}
`,
        }}
      />
    </Panel>
  );
}
