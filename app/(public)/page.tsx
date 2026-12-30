import { Fragment } from 'react';
import Frontend from '@/components/site/Frontend';
import { getLocale, translator } from '@/lib/i18n';
import { pictureSizes } from '@/lib/pictures';
import { listNews, listProjects, listSliders } from '@/lib/public-data';
import { getSite, withName } from '@/lib/site';
import { Lines, numberFormat, shortDate, stripTags, upload, wordLimiter } from '@/lib/text';

export default async function HomePage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = await getLocale(params);
  const t = translator(locale);
  const site = await getSite();
  const shown = (key: string) => site.value(key, '1') !== '0';
  const limit = (key: string, fallback: string) => Math.max(1, Math.min(12, Number.parseInt(site.value(key, fallback), 10) || 0));
  const layout = (key: string) => (site.value(key, 'grid') === 'list' ? 'list' : 'grid');

  const [sliders, projects, news] = await Promise.all([
    listSliders(locale),
    listProjects(locale, limit('projects_limit', '4')),
    listNews(locale, limit('news_limit', '3')),
  ]);

  const showVision = shown('show_vision');
  const showProjects = shown('show_projects');
  const showStatistics = shown('show_statistics');
  const showNews = shown('show_news');
  const showCta = shown('show_cta');
  const hideEmptySections = shown('hide_empty_sections');
  const heroStyle = site.value('hero_style', 'slider');
  const projectsLayout = layout('projects_layout');
  const newsLayout = layout('news_layout');
  const counters = site.group('counters');

  const content = site.group('content');
  const block = (key: string) => (content[key]?.trim() ? content[key] : '');
  const visionText = block('vision') || t('vision_desc');
  const missionText = block('mission') || t('mission_desc');
  const goalsText = block('goals') || t('goals_desc');
  const coreValuesText = block('core_values') || t('core_values_desc');
  const ctaTitle = block('homepage_cta_title').trim() || site.value('homepage_cta_title').trim() || t('ready_impact');
  const ctaDescription = block('homepage_cta_description').trim() || site.value('homepage_cta_description').trim();

  const order = sectionOrder(site.value('homepage_order'));

  return (
    <Frontend locale={locale} title="Home">
      <div id="homepage-sections" className="homepage-sections">
        {sliders.length > 0 ? (<>
          <section id="home-hero" style={{ order: order('hero') }}>
            <div id="home-hero-carousel" className="carousel slide hero-section" data-bs-ride={heroStyle === 'slider' ? 'carousel' : undefined}>
              {heroStyle === 'slider' ? (<><div className="carousel-indicators">
                  {sliders.map((slider, i) => (<Fragment key={i}>
                    <button type="button" data-bs-target="#home-hero-carousel" data-bs-slide-to={i} className={i === 0 ? 'active' : ''} aria-current={i === 0 ? 'true' : undefined} aria-label={`Slide ${i + 1}`}></button>
                  </Fragment>))}
              </div></>) : null}
              <div className="carousel-inner">
                {sliders.map((slider, i) => (<Fragment key={i}>
                  <div className={`carousel-item ${i === 0 ? 'active' : ''}`}>
                    <img {...pictureSizes(upload('sliders', slider.image), 1920, 'max(100vw, 150vh)')} fetchPriority={i === 0 ? 'high' : 'low'} className="d-block w-100 skeleton-img hero-img" alt="..." style={{ objectPosition: (slider.image_focus_x ?? 50) + '% ' + (slider.image_focus_y ?? 50) + '%' }} data-fallback="https://images.unsplash.com/photo-1526976663186-5915d42fd22a?q=80&w=1200&auto=format&fit=crop" />
                    <div className="hero-overlay"></div>
                    <div className="position-absolute top-50 start-50 translate-middle text-center text-white w-100 hero-content px-3">
                      <h1 className="display-3 fw-bold mb-3">{slider.title ?? withName(t('welcome'), site, locale)}</h1>
                      {slider.subtitle ? (<>
                        <p className="lead mb-4 mx-auto" style={{ maxWidth: "780px" }}>{slider.subtitle}</p>
                      </>) : null}
                      {slider.link ? (<>
                        <a href={slider.link} className="btn btn-primary btn-lg rounded-pill px-5 py-3 shadow-lg hover-lift">{t('learn_more')}</a>
                      </>) : null}
                    </div>
                  </div>
                </Fragment>))}
              </div>
              {heroStyle === 'slider' ? (<><button className="carousel-control-prev" type="button" data-bs-target="#home-hero-carousel" data-bs-slide="prev">{" "}
                  <span className="carousel-control-prev-icon" aria-hidden="true"></span>{" "}
                  <span className="visually-hidden">Previous</span>{" "}
                </button>{" "}
                <button className="carousel-control-next" type="button" data-bs-target="#home-hero-carousel" data-bs-slide="next">{" "}
                  <span className="carousel-control-next-icon" aria-hidden="true"></span>{" "}
                  <span className="visually-hidden">Next</span>{" "}
              </button></>) : null}
            </div>
          </section>
        </>) : (<>
          <section id="home-hero" style={{ order: order('hero') }}>
            <div id="home-hero-carousel" className="carousel slide hero-section" data-bs-ride="carousel">
              <div className="carousel-inner">
                <div className="carousel-item active">
                  <img src="https://images.unsplash.com/photo-1593113563332-9cb14fa355e1?q=80&w=1200&auto=format&fit=crop" className="d-block w-100 hero-img" alt="..." style={{ objectPosition: "50% 50%" }} />
                  <div className="hero-overlay"></div>
                  <div className="position-absolute top-50 start-50 translate-middle text-center text-white w-100 hero-content px-3">
                    <h1 className="display-3 fw-bold mb-3">{t('driving_dev')}</h1>
                    <p className="lead mb-4 mx-auto" style={{ maxWidth: "780px" }}>{t('get_involved_desc')}</p>
                    <a href="/join" className="btn btn-primary btn-lg rounded-pill px-5 py-3 shadow-lg hover-lift">{t('get_involved')}</a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>)}
        {showVision ? (<><section id="home-vision-mission-goals" className="container position-relative pb-5" style={{ marginTop: "-100px", zIndex: 10, order: order('vision') }}>
            <div className="row g-4 text-center">
              <div id="vision-card" className="col-md-6 col-lg-3">
                <div className="p-4 p-lg-5 border-0 rounded-5 shadow-lg h-100 hover-lift bg-main-gradient text-white" style={{ transform: "scale(1.05)", zIndex: 1 }}>
                  <div className="bg-white bg-opacity-25 d-inline-flex p-3 rounded-4 mb-4">
                    <i className="bi bi-eye text-white fs-1"></i>
                  </div>
                  <h4 className="fw-bold">{t('our_vision')}</h4>
                  <p className="mt-3 text-white-50"><Lines text={visionText} /></p>
                </div>
              </div>
              <div id="mission-card" className="col-md-6 col-lg-3">
                <div className="p-4 p-lg-5 border-0 rounded-5 shadow-lg h-100 glass-card hover-lift bg-white">
                  <div className="bg-primary-subtle d-inline-flex p-3 rounded-4 mb-4">
                    <i className="bi bi-bullseye text-primary fs-1"></i>
                  </div>
                  <h4 className="fw-bold">{t('our_mission')}</h4>
                  <p className="text-muted mt-3"><Lines text={missionText} /></p>
                </div>
              </div>
              <div id="goals-card" className="col-md-6 col-lg-3">
                <div className="p-4 p-lg-5 border-0 rounded-5 shadow-lg h-100 glass-card hover-lift bg-white">
                  <div className="bg-primary-subtle d-inline-flex p-3 rounded-4 mb-4">
                    <i className="bi bi-flag text-primary fs-1"></i>
                  </div>
                  <h4 className="fw-bold">{t('our_goals')}</h4>
                  <p className="text-muted mt-3"><Lines text={goalsText} /></p>
                </div>
              </div>
              <div id="core-values-card" className="col-md-6 col-lg-3">
                <div className="p-4 p-lg-5 border-0 rounded-5 shadow-lg h-100 glass-card hover-lift bg-white">
                  <div className="bg-primary-subtle d-inline-flex p-3 rounded-4 mb-4">
                    <i className="bi bi-stars text-primary fs-1"></i>
                  </div>
                  <h4 className="fw-bold">{t('core_values')}</h4>
                  <p className="text-muted mt-3"><Lines text={coreValuesText} /></p>
                </div>
              </div>
            </div>
        </section></>) : null}
        {showProjects && (! hideEmptySections || projects.length > 0) ? (<><div id="home-featured-projects" className="container py-5 my-5" style={{ order: order('projects') }}>
            <div className="text-center mb-5 section-title-wrapper">
              <h2 className="display-5 fw-bold mb-3">{t('featured_projects')}</h2>
              <div className="mx-auto bg-primary rounded-pill mb-4" style={{ width: "80px", height: "5px" }}></div>
            </div>
            <div className={`row g-4 homepage-${projectsLayout}-layout`}>
              {projects.length > 0 ? (<>{projects.map((p, i3) => (<Fragment key={i3}>
                  <div className="col-lg-4 col-md-6">
                    <div className="grid-card hover-lift h-100 border-0 shadow-sm overflow-hidden bg-white">
                      <div className="img-aspect-ratio position-relative">
                        <img {...pictureSizes(upload('projects', p.image), 1200, projectsLayout === 'list' ? '100vw' : '(min-width: 992px) 440px, (min-width: 768px) 50vw, 100vw')} loading="lazy" className="skeleton w-100 h-100 object-fit-cover" alt={p.title ?? ''} data-fallback="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop" />
                        <div className="position-absolute top-0 start-0 m-3">
                          <span className="badge glass-badge rounded-pill px-3 py-2 shadow-sm">
                            {` ${t(p.status || 'ongoing')} `}
                          </span>
                        </div>
                      </div>
                      <div className="card-body p-4">
                        <h5 className="fw-bold text-dark mb-2">{p.title}</h5>
                        <p className="text-muted small mb-4 line-clamp-2">{wordLimiter(stripTags(p.description), 15)}</p>
                        <div className="d-flex justify-content-between align-items-center">
                          <a href={`/projects/${encodeURIComponent(p.slug)}`} className="btn btn-primary rounded-pill px-4">{t('view_project')}</a>{" "}
                          <i className="bi bi-arrow-left text-primary fs-4"></i>
                        </div>
                      </div>
                    </div>
                  </div>
              </Fragment>))}</>) : (<>
                {[1, 2, 3].map((n) => (<Fragment key={n}>
                  <div className="col-lg-4 col-md-6">
                    <div className="grid-card h-100 border-0 shadow-sm rounded-5 overflow-hidden">
                      <div className="img-aspect-ratio skeleton"></div>
                      <div className="card-body p-4">
                        <div className="skeleton skeleton-text mb-2"></div>
                        <div className="skeleton skeleton-text skeleton-text-half"></div>
                      </div>
                    </div>
                  </div>
              </Fragment>))}</>)}
            </div>
            <div className="text-center mt-5">
              <a href="/projects" className="btn btn-outline-primary btn-lg rounded-pill px-5 shadow-sm hover-lift">{t('view_all_projects')}</a>
            </div>
        </div></>) : null}
        {showStatistics ? (<><div id="home-statistics" className="container py-5" style={{ order: order('statistics') }}>
            <div className="statistics-box bg-main-gradient text-white position-relative overflow-hidden">
              <div className="statistics-inner position-relative" style={{ zIndex: 2 }}>
                <div className="row text-center g-5">
                  <div className="col-md-3 col-6">
                    <div>
                      <div className="bg-white bg-opacity-10 d-inline-flex p-4 rounded-circle mb-3">
                        <i className="bi bi-briefcase text-white fs-1"></i>
                      </div>
                      <h1 className="display-4 fw-bold">{`${numberFormat((counters.active_projects ?? 50))}+`}</h1>
                      <p className="mb-0 fs-5 text-white-50">{t('active_projects')}</p>
                    </div>
                  </div>
                  <div className="col-md-3 col-6">
                    <div>
                      <div className="bg-white bg-opacity-10 d-inline-flex p-4 rounded-circle mb-3">
                        <i className="bi bi-people text-white fs-1"></i>
                      </div>
                      <h1 className="display-4 fw-bold">{`${numberFormat((counters.beneficiaries ?? 10000))}+`}</h1>
                      <p className="mb-0 fs-5 text-white-50">{t('beneficiaries')}</p>
                    </div>
                  </div>
                  <div className="col-md-3 col-6">
                    <div>
                      <div className="bg-white bg-opacity-10 d-inline-flex p-4 rounded-circle mb-3">
                        <i className="bi bi-building text-white fs-1"></i>
                      </div>
                      <h1 className="display-4 fw-bold">{`${numberFormat((counters.partners ?? 100))}+`}</h1>
                      <p className="mb-0 fs-5 text-white-50">{t('partners')}</p>
                    </div>
                  </div>
                  <div className="col-md-3 col-6">
                    <div>
                      <div className="bg-white bg-opacity-10 d-inline-flex p-4 rounded-circle mb-3">
                        <i className="bi bi-globe text-white fs-1"></i>
                      </div>
                      <h1 className="display-4 fw-bold">{numberFormat((counters.cities_reached ?? 15))}</h1>
                      <p className="mb-0 fs-5 text-white-50">{t('cities_reached')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
        </div></>) : null}
        {showNews && (! hideEmptySections || news.length > 0) ? (<><div id="home-latest-news" className="bg-light py-5 border-top border-bottom" style={{ order: order('news') }}>
            <div className="container py-5">
              <div className="text-center mb-5 section-title-wrapper">
                <h2 className="display-5 fw-bold mb-3">{t('latest_news')}</h2>
                <div className="mx-auto bg-primary rounded-pill mb-4" style={{ width: "80px", height: "5px" }}></div>
              </div>
              <div className={`row g-4 homepage-${newsLayout}-layout`}>
                {news.length > 0 ? (<>{news.map((n, i4) => (<Fragment key={i4}>
                    <div className="col-lg-4 col-md-6">
                      <div className="grid-card hover-lift h-100 bg-white border-0 shadow-sm overflow-hidden">
                        <div className="img-aspect-ratio position-relative">
                          <img {...pictureSizes(upload('news', n.image), 1200, newsLayout === 'list' ? '100vw' : '(min-width: 992px) 440px, (min-width: 768px) 50vw, 100vw')} loading="lazy" className="skeleton w-100 h-100 object-fit-cover" alt={n.title ?? ''} data-fallback="https://images.unsplash.com/photo-1495020689067-958852a7765e?w=600&auto=format&fit=crop" />
                          <div className="position-absolute bottom-0 start-0 m-3">
                            <div className="glass-badge px-3 py-1 rounded-pill small shadow-sm text-white">
                              <i className="bi bi-calendar3 me-1"></i>
                              {` ${shortDate(n.created_at)}`}
                            </div>
                          </div>
                        </div>
                        <div className="card-body p-4">
                          <div className="text-muted small mb-2">
                            <i className="bi bi-calendar3 me-1"></i>
                            {` ${shortDate(n.created_at)}`}
                          </div>
                          <h5 className="fw-bold mb-3 h-auto line-clamp-2">
                            <a href={`/news/${encodeURIComponent(n.slug)}`} className="text-dark text-decoration-none hover-primary">
                              {` ${n.title} `}
                            </a>
                          </h5>
                          <p className="text-muted small mb-4 line-clamp-2">{wordLimiter(stripTags(n.content), 20)}</p>
                          <a href={`/news/${encodeURIComponent(n.slug)}`} className="btn btn-link text-primary p-0 fw-bold text-decoration-none">
                            {` ${t('read_more')} `}
                            <i className="bi bi-arrow-left ms-1"></i>{" "}
                          </a>
                        </div>
                      </div>
                    </div>
                </Fragment>))}</>) : (<>
                  {[1, 2, 3].map((n) => (<Fragment key={n}>
                    <div className="col-lg-4 col-md-6">
                      <div className="grid-card h-100 border-0 shadow-sm rounded-5 overflow-hidden">
                        <div className="img-aspect-ratio skeleton"></div>
                        <div className="card-body p-4">
                          <div className="skeleton skeleton-text" style={{ width: "30%" }}></div>
                          <div className="skeleton skeleton-text"></div>
                        </div>
                      </div>
                    </div>
                </Fragment>))}</>)}
              </div>
            </div>
        </div></>) : null}
        {showCta ? (<><div id="home-cta" className="py-5" style={{ order: order('cta') }}>
            <div className="container">
              <div className="cta-box text-center text-white position-relative overflow-hidden rounded-5 shadow-lg px-4 px-md-5 py-5 bg-main-gradient">
                <div className="position-relative" style={{ zIndex: 2 }}>
                  <h2 className="display-5 fw-bold mb-3">{ctaTitle}</h2>
                  {ctaDescription !== '' ? (<>
                    <p className="cta-description mb-4 mx-auto">{ctaDescription}</p>
                  </>) : null}
                  <a href="/join" className="btn btn-primary btn-lg rounded-pill px-5 py-3 shadow-lg hover-lift">{t('join_us_today')}</a>
                </div>
              </div>
            </div>
        </div></>) : null}
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
.line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.hover-primary:hover { color: var(--primary-color) !important; }
.cta-box {
    border: 1px solid rgba(255, 255, 255, 0.1);
}
.cta-description {
    max-width: 760px;
    color: rgba(255, 255, 255, 0.92);
    font-size: 1.05rem;
    line-height: 1.8;
}
html[dir="rtl"] .cta-box {
    text-align: right;
}
html[dir="ltr"] .cta-box {
    text-align: left;
}
` }} />
    </Frontend>
  );
}

const SECTIONS = ['hero', 'vision', 'projects', 'statistics', 'news', 'cta'];

/** The saved order counts only when it lists every section exactly once. */
function sectionOrder(saved: string) {
  const wanted = saved.split(',').map((name) => name.trim());
  const complete = wanted.length === SECTIONS.length && SECTIONS.every((name) => wanted.includes(name));
  const sections = complete ? wanted : SECTIONS;
  return (name: string) => sections.indexOf(name) + 1;
}
