import { Fragment } from 'react';
import Frontend from '@/components/site/Frontend';
import { getLocale, translator } from '@/lib/i18n';
import { pictureSizes } from '@/lib/pictures';
import { listProjects } from '@/lib/public-data';
import { stripTags, upload, wordLimiter } from '@/lib/text';

export default async function ProjectsPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = await getLocale(params);
  const t = translator(locale);
  const projects = await listProjects(locale);

  return (
    <Frontend locale={locale} title={t('projects')} scripts={<script src="/assets/js/project-filter.js" />}>
      <div id="projects-header" className="landing-page-hero">
        <div className="container py-5 text-center position-relative" style={{ zIndex: 2 }}>
          <h1 className="display-4 fw-bold mb-3">{t('projects')}</h1>
          <nav aria-label="breadcrumb" className="landing-page-breadcrumb-wrap">
            <ol className="breadcrumb mb-0 landing-page-breadcrumb">
              <li className="breadcrumb-item"><a href="/"><i className="bi bi-house-door-fill me-1"></i>{t('home')}</a></li>
              <li className="breadcrumb-item active" aria-current="page">{t('projects')}</li>
            </ol>
          </nav>
        </div>
      </div>
      <div id="projects-grid" className="container py-5">
        <div className="d-flex justify-content-center mb-5">
          <ul className="nav filter-nav glass-card p-2 rounded-pill shadow-sm" id="projectFilters">
            <li className="nav-item">
              <a className="nav-link active rounded-pill px-4" href="#" data-filter="all">{t('all')}</a>
            </li>
            <li className="nav-item">
              <a className="nav-link rounded-pill px-4" href="#" data-filter="ongoing">{t('ongoing')}</a>
            </li>
            <li className="nav-item">
              <a className="nav-link rounded-pill px-4" href="#" data-filter="completed">{t('completed')}</a>
            </li>
          </ul>
        </div>
        <div className="row g-4" id="projectGrid">
          {projects.length > 0 ? (<>
            {projects.map((p, i1) => (<Fragment key={i1}>
              <div className="col-lg-4 col-md-6 project-item" data-status={p.status}>
                <div className="grid-card hover-lift h-100 border-0 shadow-sm overflow-hidden bg-white">
                  <div className="img-aspect-ratio position-relative">
                    <img {...pictureSizes(upload('projects', p.image), 1200, '(min-width: 992px) 440px, (min-width: 768px) 50vw, 100vw')} className="skeleton w-100 h-100 object-fit-cover" alt={p.title ?? ''} data-fallback="https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop" />
                    <div className="position-absolute top-0 start-0 m-3">
                      <span className="badge glass-badge rounded-pill px-3 py-2 shadow-sm">
                        {` ${t(p.status || 'ongoing')} `}
                      </span>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <h5 className="fw-bold mb-3">{p.title}</h5>
                    <p className="text-muted small mb-4 line-clamp-3">
                      {wordLimiter(stripTags(p.description), 20)}
                    </p>
                    <div className="d-flex justify-content-between align-items-center mt-auto">
                      <a href={`/projects/${encodeURIComponent(p.slug)}`} className="btn btn-primary rounded-pill px-4">
                        {` ${t('view_project')} `}
                      </a>{" "}
                      <i className="bi bi-arrow-left text-primary fs-4"></i>
                    </div>
                  </div>
                </div>
              </div>
            </Fragment>))}
          </>) : (<>
            <div className="col-12">
              <div className="empty-state glass-card p-5 rounded-5 text-center shadow-lg">
                <div className="bg-primary-subtle d-inline-flex p-4 rounded-circle mb-4">
                  <i className="bi bi-folder-x fs-1 text-primary"></i>
                </div>
                <h3 className="fw-bold">{t('no_projects_title')}</h3>
                <p className="text-muted mx-auto mb-4" style={{ maxWidth: "400px" }}>{t('no_projects')}</p>
                <a href="/" className="btn btn-primary rounded-pill px-5 py-2">{t('home')}</a>
              </div>
            </div>
          </>)}
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
.opacity-10 { opacity: 0.1; }
.filter-nav .nav-link { color: var(--secondary-color); font-weight: 600; transition: all 0.3s ease; }
.filter-nav .nav-link.active { background-color: var(--primary-color); color: white; }
.line-clamp-3 { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
` }} />
    </Frontend>
  );
}
