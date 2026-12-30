import { Fragment } from 'react';
import { notFound } from 'next/navigation';
import Frontend from '@/components/site/Frontend';
import { readFlash } from '@/lib/flash';
import { getLocale, translator } from '@/lib/i18n';
import { picture, pictureSizes } from '@/lib/pictures';
import { activeCities, findProject, projectSponsors } from '@/lib/public-data';
import { richText, shortDate, upload, url } from '@/lib/text';

export default async function ProjectDetailPage({ params }: { params: Promise<{ locale?: string; slug: string }> }) {
  const locale = await getLocale(params);
  const t = translator(locale);
  const project = await findProject(locale, decodeURIComponent((await params).slug));
  if (!project) notFound();
  const [cities, sponsors, flash] = await Promise.all([activeCities(), projectSponsors(project.id), readFlash()]);
  const old = flash.old ?? {};

  return (
    <Frontend locale={locale} title={`${project.title ?? ''} - ${t('projects')}`} flash={flash}>
      <div className="container py-5">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><a href="/" className="text-decoration-none">{t('home')}</a></li>
            <li className="breadcrumb-item"><a href="/projects" className="text-decoration-none">{t('projects')}</a></li>
            <li className="breadcrumb-item active" aria-current="page">{project.title}</li>
          </ol>
        </nav>
        <div className="project-detail-header shadow-lg">
          <img {...pictureSizes(upload('projects', project.image), 1920, 'max(100vw, 750px)')} fetchPriority="high" alt={project.title ?? ''} className="project-detail-img" data-fallback="https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&auto=format&fit=crop" />
        </div>
        <div className="row g-5">
          <div className="col-lg-8">
            <div className="project-content card border-0 shadow-sm p-4 p-md-5 rounded-4">
              <h1 className="fw-bold mb-4 text-primary">{project.title}</h1>
              {flash.success ? (<>
                <div className="alert alert-success border-0 shadow-sm rounded-4">
                  {flash.success}
                </div>
              </>) : null}
              {flash.error ? (<>
                <div className="alert alert-danger border-0 shadow-sm rounded-4">
                  {flash.error}
                </div>
              </>) : null}
              <div className="mb-4 text-secondary" dangerouslySetInnerHTML={richText(project.description)} />
              {sponsors.length > 0 ? (<>
                <div className="card border-0 shadow-sm rounded-4 mt-4">
                  <div className="card-body p-4">
                    <h4 className="fw-bold mb-3">{t('project_sponsors')}</h4>
                    <div className="row g-3">
                      {sponsors.map((sponsor, i1) => (<Fragment key={i1}>
                        <div className="col-6 col-md-4">
                          <div className="h-100 border rounded-4 p-3 d-flex align-items-center justify-content-center bg-white shadow-sm">
                            {sponsor.website_url ? (<>
                              <a href={sponsor.website_url} target="_blank" rel="noopener" className="d-flex align-items-center justify-content-center">{" "}
                                <img src={picture(url(sponsor.logo_path), 640)} loading="lazy" alt={sponsor.name ?? ''} className="img-fluid" style={{ maxHeight: "70px", objectFit: "contain" }} />{" "}
                              </a>{" "}
                            </>) : (<>{" "}
                              <img src={picture(url(sponsor.logo_path), 640)} loading="lazy" alt={sponsor.name ?? ''} className="img-fluid" style={{ maxHeight: "70px", objectFit: "contain" }} />
                            </>)}
                          </div>
                        </div>
                      </Fragment>))}
                    </div>
                  </div>
                </div>
              </>) : null}
              {project.allow_enrollment ? (<>
                <div className="card border-0 shadow-sm rounded-4 mt-4">
                  <div className="card-body p-4">
                    <h4 className="fw-bold mb-3">{t('apply_to_enroll')}</h4>
                    <form action={`/projects/${encodeURIComponent(project.slug)}/enroll`} method="post">
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label">{t('full_name')}</label>{" "}
                          <input type="text" name="name" className="form-control" defaultValue={old.name} required />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">{t('email_address')}</label>{" "}
                          <input type="email" name="email" className="form-control" defaultValue={old.email} required />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">{t('phone')}</label>{" "}
                          <input type="text" name="phone" className="form-control" defaultValue={old.phone} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">{t('city')}</label>{" "}
                          <select name="city" className="form-select" defaultValue={old.city}>
                            <option value="">{t('choose_city')}</option>
                            {cities.map((city, i2) => (<Fragment key={i2}>
                              <option value={city.id}>
                                {city.name}
                              </option>
                            </Fragment>))}
                          </select>
                        </div>
                        <div className="col-12">
                          <label className="form-label">{t('reason_to_participate')}</label>
                          <textarea name="reason" className="form-control" rows={4} defaultValue={old.reason} />
                        </div>
                      </div>
                      <div className="mt-3 d-flex justify-content-end">
                        <button className="btn btn-primary rounded-pill px-4" type="submit">
                          {` ${t('submit_application')} `}
                        </button>
                      </div>
                      <div className="d-none" aria-hidden="true">
                        <label>{t('website')}</label>{" "}
                        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                      </div>
                    </form>
                  </div>
                </div>
              </>) : (<>
                <div className="alert alert-light border-0 shadow-sm rounded-4 mt-4">
                  <i className="bi bi-info-circle me-2"></i>{t('enrollment_closed')}
                </div>
              </>)}
            </div>
          </div>
          <div className="col-lg-4">
            <div className="project-sidebar">
              <h4 className="fw-bold mb-4 border-bottom pb-2">{t('project_info')}</h4>
              <div className="project-meta-item">
                <div className="project-meta-icon">
                  <i className="bi bi-activity"></i>
                </div>
                <div>
                  <div className="small text-secondary">{t('project_status')}</div>
                  <div className="fw-bold">
                    <span className={`badge badge-${project.status} text-uppercase`}>
                      {` ${t(project.status)} `}
                    </span>
                  </div>
                </div>
              </div>
              <div className="project-meta-item">
                <div className="project-meta-icon">
                  <i className="bi bi-calendar-check"></i>
                </div>
                <div>
                  <div className="small text-secondary">{t('date_started')}</div>
                  <div className="fw-bold">{shortDate(project.created_at)}</div>
                </div>
              </div>
              <div className="project-meta-item">
                <div className="project-meta-icon">
                  <i className="bi bi-geo-alt"></i>
                </div>
                <div>
                  <div className="small text-secondary">{t('location')}</div>
                  <div className="fw-bold">Libya</div>
                </div>
              </div>
              <hr className="my-4" />
              <div className="text-center">
                <p className="small text-secondary mb-3">{t('share_this_project')}</p>
                <div className="d-flex justify-content-center gap-2">
                  <a href="#" className="btn btn-outline-secondary btn-sm rounded-circle"><i className="bi bi-facebook"></i></a>{" "}
                  <a href="#" className="btn btn-outline-secondary btn-sm rounded-circle"><i className="bi bi-twitter-x"></i></a>{" "}
                  <a href="#" className="btn btn-outline-secondary btn-sm rounded-circle"><i className="bi bi-linkedin"></i></a>
                </div>
              </div>
              <div className="mt-5">
                <a href="/contact" className="btn btn-primary w-100 rounded-pill py-3">
                  {` ${t('join_movement')} `}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Frontend>
  );
}
