import { Fragment } from 'react';
import { notFound } from 'next/navigation';
import Frontend from '@/components/site/Frontend';
import { getLocale, translator } from '@/lib/i18n';
import { picture, pictureSizes } from '@/lib/pictures';
import { findNews, recentNews } from '@/lib/public-data';
import { richText, shortDate, upload } from '@/lib/text';

export default async function NewsDetailPage({ params }: { params: Promise<{ locale?: string; slug: string }> }) {
  const locale = await getLocale(params);
  const t = translator(locale);
  const slug = decodeURIComponent((await params).slug);
  const post = await findNews(locale, slug);
  if (!post) notFound();
  const recent = await recentNews(locale, slug);

  return (
    <Frontend locale={locale} title={`${post.title ?? ''} - ${t('news')}`}>
      <div className="container py-5">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><a href="/" className="text-decoration-none">{t('home')}</a></li>
            <li className="breadcrumb-item"><a href="/news" className="text-decoration-none">{t('news')}</a></li>
            <li className="breadcrumb-item active" aria-current="page">{post.title}</li>
          </ol>
        </nav>
        <div className="row g-5">
          <div className="col-lg-8">
            <article>
              <div className="news-detail-header shadow-lg">
                <img {...pictureSizes(upload('news', post.image), 1920, 'max(100vw, 750px)')} fetchPriority="high" alt={post.title ?? ''} data-fallback="https://images.unsplash.com/photo-1495020689067-958852a7765e?w=1200&auto=format&fit=crop" />
                <div className="news-detail-overlay">
                  <div className="news-date-badge bg-primary text-white">
                    {shortDate(post.created_at)}
                  </div>
                  <h1 className="fw-bold mb-0">{post.title}</h1>
                </div>
              </div>
              <div className="news-content p-2" dangerouslySetInnerHTML={richText(post.content)} />
              <div className="border-top border-bottom py-4 my-5 d-flex justify-content-between align-items-center">
                <span className="small fw-bold text-secondary text-uppercase">{t('share_this_article')}</span>
                <div className="d-flex gap-2">
                  <a href="#" className="btn btn-outline-secondary btn-sm rounded-circle"><i className="bi bi-facebook"></i></a>{" "}
                  <a href="#" className="btn btn-outline-secondary btn-sm rounded-circle"><i className="bi bi-twitter-x"></i></a>{" "}
                  <a href="#" className="btn btn-outline-secondary btn-sm rounded-circle"><i className="bi bi-linkedin"></i></a>
                </div>
              </div>
              <div className="mb-5">
                <a href="/news" className="btn btn-outline-primary rounded-pill px-4">{" "}
                  <i className="bi bi-arrow-left me-2"></i>{` ${t('back_to_news')} `}
                </a>
              </div>
            </article>
          </div>
          <div className="col-lg-4">
            <aside className="sticky-top" style={{ top: "100px" }}>
              <div className="widget">
                <h5 className="widget-title">{t('recent_posts')}</h5>
                <div className="recent-posts-list mt-3">
                  {recent.length > 0 ? (<>
                    {recent.map((rn, i1) => (<Fragment key={i1}>
                      <div className="recent-post-item">
                        <img src={picture(upload('news', rn.image), 256)} loading="lazy" alt={rn.title ?? ''} className="recent-post-img" data-fallback="https://images.unsplash.com/photo-1495020689067-958852a7765e?w=200&auto=format&fit=crop" />
                        <div>
                          <h6 className="recent-post-title">
                            <a href={`/news/${encodeURIComponent(rn.slug)}`} className="text-dark text-decoration-none hover-primary">
                              {` ${rn.title} `}
                            </a>
                          </h6>
                          <div className="recent-post-date">
                            {shortDate(rn.created_at)}
                          </div>
                        </div>
                      </div>
                    </Fragment>))}
                  </>) : (<>
                    <p className="small text-secondary">No recent posts found.</p>
                  </>)}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </Frontend>
  );
}
