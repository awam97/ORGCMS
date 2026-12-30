import { Fragment } from 'react';
import Frontend from '@/components/site/Frontend';
import { getLocale, translator } from '@/lib/i18n';
import { pictureSizes } from '@/lib/pictures';
import { listNews } from '@/lib/public-data';
import { shortDate, stripTags, upload, wordLimiter } from '@/lib/text';

export default async function NewsPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = await getLocale(params);
  const t = translator(locale);
  const news = await listNews(locale);

  return (
    <Frontend locale={locale} title={t('news')}>
      <div id="news-header" className="landing-page-hero">
        <div className="container py-5 text-center position-relative" style={{ zIndex: 2 }}>
          <h1 className="display-4 fw-bold mb-3">{t('news')}</h1>
          <nav aria-label="breadcrumb" className="landing-page-breadcrumb-wrap">
            <ol className="breadcrumb mb-0 landing-page-breadcrumb">
              <li className="breadcrumb-item"><a href="/"><i className="bi bi-house-door-fill me-1"></i>{t('home')}</a></li>
              <li className="breadcrumb-item active" aria-current="page">{t('news')}</li>
            </ol>
          </nav>
        </div>
      </div>
      <div id="news-grid" className="container py-5">
        <div className="row g-4">
          {news.length > 0 ? (<>
            {news.map((post, i1) => (<Fragment key={i1}>
              <div className="col-lg-4 col-md-6">
                <article className="grid-card hover-lift h-100 bg-white border-0 shadow-sm overflow-hidden">
                  <div className="img-aspect-ratio position-relative">
                    <img {...pictureSizes(upload('news', post.image), 1200, '(min-width: 992px) 440px, (min-width: 768px) 50vw, 100vw')} className="skeleton w-100 h-100 object-fit-cover" alt={post.title ?? ''} data-fallback="https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&auto=format&fit=crop" />
                    <div className="position-absolute bottom-0 start-0 m-3">
                      <div className="glass-badge px-3 py-1 rounded-pill small shadow-sm">
                        <i className="bi bi-calendar3 me-1"></i>
                        {` ${shortDate(post.created_at)}`}
                      </div>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <div className="text-muted small mb-2">
                      <i className="bi bi-calendar3 me-1"></i>
                      {` ${shortDate(post.created_at)}`}
                    </div>
                    <h5 className="fw-bold mb-3 h-auto line-clamp-2">
                      <a href={`/news/${encodeURIComponent(post.slug)}`} className="text-dark text-decoration-none hover-primary">
                        {` ${post.title} `}
                      </a>
                    </h5>
                    <p className="text-muted small mb-4 line-clamp-3">
                      {wordLimiter(stripTags(post.content), 25)}
                    </p>
                    <a href={`/news/${encodeURIComponent(post.slug)}`} className="btn btn-link text-primary p-0 fw-bold text-decoration-none">
                      {` ${t('read_more')} `}
                      <i className="bi bi-arrow-left ms-1"></i>{" "}
                    </a>
                  </div>
                </article>
              </div>
            </Fragment>))}
          </>) : (<>
            <div className="col-12 text-center">
              <div className="empty-state glass-card p-5 rounded-5 shadow-lg">
                <div className="bg-primary-subtle d-inline-flex p-4 rounded-circle mb-4">
                  <i className="bi bi-newspaper fs-1 text-primary"></i>
                </div>
                <h3 className="fw-bold">{t('no_news_title')}</h3>
                <p className="text-muted mx-auto mb-4" style={{ maxWidth: "400px" }}>{t('no_news')}</p>
                <a href="/" className="btn btn-primary rounded-pill px-5 py-2">{t('home')}</a>
              </div>
            </div>
          </>)}
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
.opacity-10 { opacity: 0.1; }
.line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.line-clamp-3 { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.hover-primary:hover { color: var(--primary-color) !important; }
` }} />
    </Frontend>
  );
}
