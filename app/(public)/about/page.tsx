import { Fragment } from 'react';
import Frontend from '@/components/site/Frontend';
import { getLocale, translator } from '@/lib/i18n';
import { picture } from '@/lib/pictures';
import { listTeam } from '@/lib/public-data';
import { getSite, siteName, withName } from '@/lib/site';
import { Lines, upload } from '@/lib/text';

export default async function AboutPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = await getLocale(params);
  const t = translator(locale);
  const site = await getSite();
  const team = await listTeam(locale);
  const aboutTitle = `${t('about_title_prefix')} ${siteName(site, locale)}`;
  const aboutStoryImage = site.value('about_story_image').trim()
    || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop';
  const story = site.value(`about_story_${locale}`).trim() || withName(t('our_story_desc'), site, locale);
  const years = site.value('about_years').trim() || '6';
  // The original page always shows these standard texts; the ones typed in Settings appear on the homepage.
  const visionText = t('vision_desc');
  const missionText = t('mission_desc');
  const goalsText = t('goals_desc');
  const coreValuesText = t('core_values_desc');

  return (
    <Frontend locale={locale} title={aboutTitle}>
      <div id="about-header" className="landing-page-hero">
        <div className="container py-5 text-center position-relative" style={{ zIndex: 2 }}>
          <h1 className="display-4 fw-bold mb-3">{aboutTitle}</h1>
          <nav aria-label="breadcrumb" className="landing-page-breadcrumb-wrap">
            <ol className="breadcrumb mb-0 landing-page-breadcrumb">
              <li className="breadcrumb-item"><a href="/"><i className="bi bi-house-door-fill me-1"></i>{t('home')}</a></li>
              <li className="breadcrumb-item active" aria-current="page">{t('about')}</li>
            </ol>
          </nav>
        </div>
      </div>
      <section id="about-story" className="py-5">
        <div className="container py-lg-5">
          <div className="row align-items-center">
            <div className="col-lg-6 mb-4 mb-lg-0">
              <div className="pe-lg-5">
                <h6 className="text-primary fw-bold text-uppercase mb-3">{aboutTitle}</h6>
                <h2 className="display-5 fw-bold mb-4">{t('our_story')}</h2>
                <p className="text-muted fs-5 leading-relaxed"><Lines text={story} /></p>
                <div className="mt-4 pt-2">
                  <div className="d-flex align-items-center mb-3">
                    <div className="bg-primary-subtle p-2 rounded-circle me-3">
                      <i className="bi bi-check2 text-primary"></i>
                    </div>
                    <span className="fw-semibold">{t('locally_driven')}</span>
                  </div>
                  <div className="d-flex align-items-center mb-3">
                    <div className="bg-primary-subtle p-2 rounded-circle me-3">
                      <i className="bi bi-check2 text-primary"></i>
                    </div>
                    <span className="fw-semibold">{t('transparent_funding')}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6 position-relative">
              <img src={picture(aboutStoryImage, 1200)} className="img-fluid rounded-4 shadow-lg" alt={t('our_story')} />
              <div className="position-absolute bottom-0 start-0 bg-primary text-white p-4 rounded-4 m-4 d-none d-md-block shadow-lg">
                <h4 className="fw-bold mb-0">{t('years_experience').replace('{years}', years)}</h4>
                <small>{t('community_development')}</small>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="about-values" className="py-5 bg-light">
        <div className="container py-lg-5">
          <div className="text-center mb-5">
            <h6 className="text-primary fw-bold text-uppercase mb-2">{t('what_defines_us')}</h6>
            <h2 className="display-6 fw-bold">{t('core_values')}</h2>
          </div>
          <div className="row g-4">
            <div className="col-md-6 col-lg-3">
              <div className="card h-100 border-0 shadow-sm text-center p-4 card-hover">
                <div className="bg-primary text-white rounded-circle p-3 mx-auto mb-4 d-inline-flex align-items-center justify-content-center" style={{ width: "70px", height: "70px" }}>
                  <i className="bi bi-eye fs-2"></i>
                </div>
                <h4 className="fw-bold h5">{t('our_vision')}</h4>
                <p className="text-muted small mb-0"><Lines text={visionText} /></p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="card h-100 border-0 shadow-sm text-center p-4 card-hover">
                <div className="bg-primary text-white rounded-circle p-3 mx-auto mb-4 d-inline-flex align-items-center justify-content-center" style={{ width: "70px", height: "70px" }}>
                  <i className="bi bi-bullseye fs-2"></i>
                </div>
                <h4 className="fw-bold h5">{t('our_mission')}</h4>
                <p className="text-muted small mb-0"><Lines text={missionText} /></p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="card h-100 border-0 shadow-sm text-center p-4 card-hover">
                <div className="bg-primary text-white rounded-circle p-3 mx-auto mb-4 d-inline-flex align-items-center justify-content-center" style={{ width: "70px", height: "70px" }}>
                  <i className="bi bi-flag fs-2"></i>
                </div>
                <h4 className="fw-bold h5">{t('our_goals')}</h4>
                <p className="text-muted small mb-0"><Lines text={goalsText} /></p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="card h-100 border-0 shadow-sm text-center p-4 card-hover">
                <div className="bg-primary text-white rounded-circle p-3 mx-auto mb-4 d-inline-flex align-items-center justify-content-center" style={{ width: "70px", height: "70px" }}>
                  <i className="bi bi-stars fs-2"></i>
                </div>
                <h4 className="fw-bold h5">{t('core_values')}</h4>
                <p className="text-muted small mb-0"><Lines text={coreValuesText} /></p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="about-team" className="py-5">
        <div className="container py-lg-5">
          <div className="text-center mb-5">
            <h6 className="text-primary fw-bold text-uppercase mb-2">{t('meet_team')}</h6>
            <h2 className="display-6 fw-bold">{t('team_desc')}</h2>
          </div>
          <div className="row g-4">
            {team.length > 0 ? (<>
              {team.map((member, i1) => (<Fragment key={i1}>
                <div className="col-lg-3 col-sm-6">
                  <div className="team-member-card h-100 text-center p-4">
                    <div className="position-relative d-inline-block overflow-hidden rounded-circle mb-3" style={{ width: "200px", height: "200px" }}>
                      <img src={picture(upload('team', member.image), 640)} loading="lazy" className="w-100 h-100 object-fit-cover transition-all grayscale-hover" alt={member.name ?? ''} data-fallback={`https://ui-avatars.com/api/?name=${encodeURIComponent(member.name ?? '')}&background=random`} />
                    </div>
                    <h5 className="fw-bold mb-1">{member.name}</h5>
                    <p className="text-primary small mb-3">{member.position}</p>
                    <div className="d-flex justify-content-center gap-2">
                      {member.linkedin ? (<>
                        <a href={member.linkedin} target="_blank" className="text-muted hover-primary"><i className="bi bi-linkedin"></i></a>{" "}
                      </>) : null}{" "}
                      {member.twitter ? (<>{" "}
                        <a href={member.twitter} target="_blank" className="text-muted hover-primary"><i className="bi bi-twitter-x"></i></a>{" "}
                      </>) : null}{" "}
                      {member.facebook ? (<>{" "}
                        <a href={member.facebook} target="_blank" className="text-muted hover-primary"><i className="bi bi-facebook"></i></a>{" "}
                      </>) : null}{" "}
                      {member.instagram ? (<>{" "}
                        <a href={member.instagram} target="_blank" className="text-muted hover-primary"><i className="bi bi-instagram"></i></a>
                      </>) : null}
                    </div>
                  </div>
                </div>
              </Fragment>))}
            </>) : (<>
              <div className="col-12">
                <div className="empty-state soft-shadow border-0">
                  <div className="empty-state-icon">
                    <i className="bi bi-people"></i>
                  </div>
                  <h3 className="fw-bold">{t('team_growing')}</h3>
                  <p className="text-secondary mx-auto mb-0" style={{ maxWidth: "400px" }}>{t('no_team_yet')}</p>
                </div>
              </div>
            </>)}
          </div>
        </div>
      </section>
      <section id="about-cta" className="py-5 text-center">
        <div className="container py-lg-4">
          <div className="about-cta-box">
            <h2 className="display-6 fw-bold mb-3">{t('join_movement')}</h2>
            <div className="d-flex justify-content-center gap-3 flex-wrap">
              <a href="/contact" className="btn btn-primary btn-lg border-0 px-5">{t('contact')}</a>{" "}
              <a href="/join" className="btn btn-outline-primary btn-lg px-5">{t('join')}</a>
            </div>
          </div>
        </div>
      </section>
    </Frontend>
  );
}
