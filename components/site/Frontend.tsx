import { Fragment, type ReactNode } from 'react';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { currentAdmin } from '@/lib/admin/auth';
import type { Flash } from '@/lib/flash';
import { translator, type Locale } from '@/lib/i18n';
import { picture } from '@/lib/pictures';
import { activeSponsors } from '@/lib/public-data';
import { PATH_HEADER, clientIp } from '@/lib/request';
import { DEFAULT_LOGO, DEFAULT_SECONDARY_COLOR, DEFAULT_WHITE_LOGO, defaultCopyright, getSite, primaryColor, siteName, socialLinks as readSocialLinks, type Site } from '@/lib/site';
import { IMAGE_FALLBACK, hexToRgb, url } from '@/lib/text';
import { recordVisit } from '@/lib/visits';
import AdminMenu from './AdminMenu';

const FONTS = ['Poppins', 'IBM Plex Sans Arabic', 'Roboto', 'Open Sans', 'Montserrat', 'Inter', 'Lato', 'Oswald', 'Playfair Display', 'Noto Sans Arabic', 'Cairo', 'Tajawal'];

type Props = {
  locale: Locale;
  title: string;
  children: ReactNode;
  /** Message from the last form, repeated in the footer as on the original site. */
  flash?: Flash;
  /** Page scripts, loaded after Bootstrap. */
  scripts?: ReactNode;
};

/** The shared page frame: head, top bar, menu, sponsors and footer. */
export default async function Frontend({ locale, title, children, flash: footerFlash = {}, scripts }: Props) {
  const [site, sponsors, requestHeaders, admin] = await Promise.all([getSite(), activeSponsors(), headers(), currentAdmin()]);
  const t = translator(locale);

  // Cached pages have no request: their visits are reported by visit.js, and nobody is signed in there.
  const path = requestHeaders.get(PATH_HEADER);
  const ip = clientIp(requestHeaders);
  const agent = requestHeaders.get('user-agent') ?? '';
  if (path) after(() => recordVisit(path, ip, agent).catch((error) => console.error('Visit not recorded', error)));

  const shown = (key: string) => site.value(key, '1') !== '0';
  const showSponsors = shown('show_sponsors');
  const showProjects = shown('show_projects');
  const showNews = shown('show_news');
  const showEvents = shown('show_events');
  const showContact = shown('show_contact');
  const showAbout = shown('show_about');
  const showJoin = shown('show_join');
  const socialLinks = readSocialLinks(site);
  const siteTitle = siteName(site, locale);
  const logoUrl = picture(url(site.value('logo_path', DEFAULT_LOGO).trim()), 640);
  const whiteLogoUrl = picture(url(site.value('white_logo_path', DEFAULT_WHITE_LOGO).trim()), 640);
  const faviconUrl = url(site.value('favicon_path', 'favicon.ico').trim());
  const { fontsUrl, style } = theme(site);

  return (
    <>
      <head>
        <title>{`${title} - ${siteTitle}`}</title>
        <meta name="description" content={site.value('meta_description', siteTitle)} />
        <meta name="keywords" content={site.value('meta_keywords', 'organization, development, community')} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href={fontsUrl} rel="stylesheet" />
        <link rel="icon" href={faviconUrl} type="image/x-icon" />
        <link rel="shortcut icon" href={faviconUrl} type="image/x-icon" />
        <link rel="stylesheet" href="/assets/vendor/bootstrap-icons/font/bootstrap-icons.min.css" />
        <link rel="stylesheet" href={`/assets/vendor/bootstrap/bootstrap${locale === 'ar' ? '.rtl' : ''}.min.css`} />
        <link rel="stylesheet" href="/assets/css/style.css" />
        <script dangerouslySetInnerHTML={{ __html: IMAGE_FALLBACK }} />
      </head>
      <body className="is-loading d-flex flex-column min-vh-100" style={style} suppressHydrationWarning>
        <div id="main-top-header" className="text-white py-2 d-none d-lg-block">
          <div className="container d-flex justify-content-between align-items-center top-header-inner">
            <div className="small d-flex align-items-center flex-wrap gap-3">
              <span><i className="bi bi-envelope me-1"></i>{` ${site.value('email', 'info@example.org')}`}</span>{" "}
              <span className="ms-4"><i className="bi bi-telephone me-1"></i>{` ${site.value('phone', '+218 00 000 0000')}`}</span>
            </div>
            <div className="small d-flex align-items-center flex-wrap gap-2">
              {socialLinks.facebook ? (<a href={socialLinks.facebook} target="_blank" rel="noopener" className="text-white me-3 text-decoration-none"><i className="bi bi-facebook"></i></a>) : null}{" "}
              {socialLinks.twitter ? (<a href={socialLinks.twitter} target="_blank" rel="noopener" className="text-white me-3 text-decoration-none"><i className="bi bi-twitter-x"></i></a>) : null}{" "}
              {socialLinks.linkedin ? (<a href={socialLinks.linkedin} target="_blank" rel="noopener" className="text-white me-4 text-decoration-none"><i className="bi bi-linkedin"></i></a>) : null}
              {admin ? <AdminMenu admin={admin} t={t} color={primaryColor(site)} /> : (<a href="/admin/login" className="text-white text-decoration-none small border-start ps-4"><i className="bi bi-person-lock me-1"></i>{` ${t('login')}`}</a>)}
            </div>
          </div>
        </div>
        <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
          <div className="container">
            <a className="navbar-brand" href="/">{" "}
              <img src={logoUrl} alt={siteTitle} />{" "}
            </a>{" "}
            <button className="navbar-toggler" type="button" data-bs-toggle="offcanvas" data-bs-target="#mainNav" aria-controls="mainNav" aria-label="Toggle navigation">{" "}
              <span className="navbar-toggler-icon"></span>{" "}
            </button>
            <div className="offcanvas offcanvas-end" tabIndex={-1} id="mainNav" aria-labelledby="mainNavLabel">
              <div className="offcanvas-header border-bottom">
                <h5 className="offcanvas-title" id="mainNavLabel"><img src={logoUrl} alt={siteTitle} style={{ height: "30px" }} /></h5>
                <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
              </div>
              <div className="offcanvas-body">
                <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
                  <li className="nav-item"><a className="nav-link" href="/">{t('home')}</a></li>
                  {showAbout ? (<li className="nav-item"><a className="nav-link" href="/about">{t('about')}</a></li>) : null}
                  {showProjects ? (<><li className="nav-item"><a className="nav-link" href="/projects">{t('projects')}</a>
                    </li>
                  </>) : null}
                  {showNews ? (<li className="nav-item"><a className="nav-link" href="/news">{t('news')}</a></li>) : null}
                  {showEvents ? (<li className="nav-item"><a className="nav-link" href="/events">{t('events')}</a></li>) : null}
                  {showContact ? (<><li className="nav-item"><a className="nav-link" href="/contact">{t('contact')}</a>
                    </li>
                  </>) : null}
                </ul>
                <div className="d-flex align-items-lg-center flex-column flex-lg-row mt-3 mt-lg-0">
                  {showJoin ? (<><a href="/join" className="btn btn-primary me-lg-2 ms-lg-3 mb-2 mb-lg-0">{t('join')}</a>
                  </>) : null}
                  <div className="dropdown me-lg-2 mb-2 mb-lg-0">
                    <button className="btn btn-outline-secondary dropdown-toggle d-flex align-items-center" type="button" data-bs-toggle="dropdown" aria-expanded="false">{" "}
                      <i className="bi bi-globe2 me-2"></i>
                      {` ${(locale === 'en') ? 'English' : 'العربية'} `}
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2">
                      <li><a className={`dropdown-item ${(locale === 'en') ? 'active bg-primary' : ''}`} href="/lang/en">English</a></li>
                      <li><a className={`dropdown-item ${(locale === 'ar') ? 'active bg-primary' : ''}`} href="/lang/ar">العربية</a></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>
        <main className="flex-grow-1">
          {children}
        </main>
        <div className="global-loading-overlay" id="globalLoadingOverlay" aria-hidden="true">
          <div className="spinner-border text-white" role="status">
            <span className="visually-hidden">{t('loading')}</span>
          </div>
        </div>
        {showSponsors ? (<><section id="sponsors" className="py-5 bg-white border-top">
            <div className="container py-3">
              <div className="text-center mb-4">
                <h6 className="text-primary fw-bold text-uppercase mb-2">{t('sponsors')}</h6>
                <h2 className="fw-bold mb-0">{t('our_sponsors')}</h2>
              </div>
              {sponsors.length > 0 ? (<>
                {sponsors.length > 4 ? (<>
                  <div className="sponsor-slider overflow-hidden">
                    <div className="sponsor-track">
                      {([...sponsors, ...sponsors]).map((sponsor, i1) => (<Fragment key={i1}>
                        <div className="sponsor-logo-item">
                          <a href={sponsor.website_url ? sponsor.website_url : '#'} className="d-flex align-items-center justify-content-center h-100 text-decoration-none" target={sponsor.website_url ? '_blank' : undefined} rel={sponsor.website_url ? 'noopener' : undefined}>
                            <div className="p-0 h-100 d-flex align-items-center justify-content-center sponsor-logo-card">
                              <img src={picture(url(sponsor.logo_path), 640)} loading="lazy" alt={sponsor.name ?? ''} className="img-fluid w-100 sponsor-logo-image" />
                            </div>
                          </a>
                        </div>
                      </Fragment>))}
                    </div>
                  </div>
                </>) : (<>
                  <div className="row g-3 justify-content-center align-items-stretch">
                    {sponsors.map((sponsor, i2) => (<Fragment key={i2}>
                      <div className="col-6 col-md-4 col-lg-2">
                        <a href={sponsor.website_url ? sponsor.website_url : '#'} className="d-block h-100 text-decoration-none" target={sponsor.website_url ? '_blank' : undefined} rel={sponsor.website_url ? 'noopener' : undefined}>
                          <div className="p-0 h-100 d-flex align-items-center justify-content-center sponsor-logo-card">
                            <img src={picture(url(sponsor.logo_path), 640)} loading="lazy" alt={sponsor.name ?? ''} className="img-fluid w-100 sponsor-logo-image" />
                          </div>
                        </a>
                      </div>
                    </Fragment>))}
                  </div>
                </>)}
              </>) : (<>
                <div className="row justify-content-center">
                  <div className="col-lg-8">
                    <div className="border rounded-4 bg-light text-center p-5">
                      <i className="bi bi-award display-5 text-primary d-block mb-3"></i>
                      <h5 className="fw-bold mb-2">{t('no_sponsors_title')}</h5>
                      <p className="text-secondary mb-0">{t('no_sponsors')}</p>
                    </div>
                  </div>
                </div>
              </>)}
            </div>
        </section></>) : null}
        <footer id="main-footer" className="text-white py-5 mt-auto">
          <div className="container">
            {footerFlash.success ? (<>
              <div className="alert alert-success border-0 shadow-sm rounded-4 mb-4">
                {footerFlash.success}
              </div>
            </>) : null}
            {footerFlash.error ? (<>
              <div className="alert alert-danger border-0 shadow-sm rounded-4 mb-4">
                {footerFlash.error}
              </div>
            </>) : null}
            <div className="row gy-4">
              <div className="col-lg-4 col-md-6">
                <img src={whiteLogoUrl} loading="lazy" alt={siteTitle} style={{ height: "60px" }} className="mb-3" />
                <p className="text-secondary pe-md-4">{site.value('tagline', t('tagline'))}</p>
                <div className="d-flex gap-3 mt-4">
                  {socialLinks.facebook ? (<a href={socialLinks.facebook} target="_blank" rel="noopener" className="btn btn-outline-light btn-sm rounded-circle"><i className="bi bi-facebook"></i></a>) : null}{" "}
                  {socialLinks.twitter ? (<a href={socialLinks.twitter} target="_blank" rel="noopener" className="btn btn-outline-light btn-sm rounded-circle"><i className="bi bi-twitter-x"></i></a>) : null}{" "}
                  {socialLinks.instagram ? (<a href={socialLinks.instagram} target="_blank" rel="noopener" className="btn btn-outline-light btn-sm rounded-circle"><i className="bi bi-instagram"></i></a>) : null}{" "}
                  {socialLinks.linkedin ? (<a href={socialLinks.linkedin} target="_blank" rel="noopener" className="btn btn-outline-light btn-sm rounded-circle"><i className="bi bi-linkedin"></i></a>) : null}
                </div>
              </div>
              <div className="col-lg-4 col-md-6">
                <h5 className="text-primary mb-4">{t('quick_links')}</h5>
                <ul className="list-unstyled">
                  {showAbout ? (<><li className="mb-2"><a href="/about" className="text-secondary text-decoration-none hover-white">{t('about')}</a></li>
                  </>) : null}
                  {showProjects ? (<><li className="mb-2"><a href="/projects" className="text-secondary text-decoration-none hover-white">{t('projects')}</a></li>
                  </>) : null}
                  {showNews ? (<><li className="mb-2"><a href="/news" className="text-secondary text-decoration-none hover-white">{t('news')}</a></li>
                  </>) : null}
                  <li className="mb-2"><a href="/contact" className="text-secondary text-decoration-none hover-white">{t('contact')}</a></li>
                </ul>
              </div>
              <div className="col-lg-4 col-md-6">
                <h5 className="text-primary mb-4">{t('contact_info')}</h5>
                <ul className="list-unstyled text-secondary">
                  <li className="mb-2"><i className="bi bi-geo-alt me-2 text-primary"></i>{` ${site.value('address', '123 Tripoli St, Libya')}`}</li>
                  <li className="mb-2"><i className="bi bi-envelope me-2 text-primary"></i>{` ${site.value('email', 'info@example.org')}`}</li>
                  <li className="mb-2"><i className="bi bi-telephone me-2 text-primary"></i>{` ${site.value('phone', '+218 00 000 0000')}`}</li>
                </ul>
              </div>
            </div>
            <div className="text-center pt-4 mt-5 border-top border-secondary text-secondary small">
              {site.value('copyright_text', defaultCopyright(site, locale))}
            </div>
          </div>
        </footer>
        <script src="/assets/vendor/bootstrap/bootstrap.bundle.min.js" />
        <script src="/assets/js/main.js" />
        <script src="/assets/js/page-ready.js" />
        {scripts}
        {path ? null : <script src="/assets/js/visit.js" />}
        {/* Speed measurements only exist on Vercel; elsewhere the script would be missing. */}
        {process.env.VERCEL ? <SpeedInsights /> : null}
      </body>
    </>
  );
}

/** Colours, font and hero picture chosen in Settings, passed to the stylesheet as CSS variables. */
function theme(site: Site) {
  const chosen = site.value('font_family', 'Poppins');
  const fontFamily = FONTS.includes(chosen) ? chosen : 'Poppins';
  const weights = 'wght@400;500;600;700;800';
  const hero = site.value('landing_hero_bg_image').trim()
    .replace(/^url\((.*)\)$/i, '$1')
    .replace(/^[\s"']+|[\s"']+$/g, '')
    .replaceAll('\\/', '/');
  const heroUrl = picture(hero, 1920) || defaultHero(primaryColor(site));
  return {
    fontsUrl: `https://fonts.googleapis.com/css2?family=${fontFamily.replaceAll(' ', '+')}:${weights}&family=IBM+Plex+Sans+Arabic:${weights}&family=Poppins:${weights}&display=swap`,
    style: {
      '--primary-color': primaryColor(site),
      '--primary-hover': `color-mix(in srgb, ${primaryColor(site)} 85%, black)`,
      '--primary-rgb': hexToRgb(primaryColor(site)),
      '--secondary-color': site.value('secondary_color', DEFAULT_SECONDARY_COLOR),
      '--site-font-family': `'${fontFamily}', 'IBM Plex Sans Arabic', Poppins, sans-serif`,
      '--landing-hero-bg-image': `url('${heroUrl.replace(/['\\]/g, '\\$&')}')`,
      '--landing-hero-bg-position': 'center center',
    } as React.CSSProperties,
  };
}

/** Background of the page headings until a picture is chosen in Settings, in the organization's colour. */
function defaultHero(color: string) {
  return `data:image/svg+xml,${encodeURIComponent(`<svg width="1600" height="600" viewBox="0 0 1600 600" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect width="1600" height="600" fill="#1A1D21"/>
<path d="M0 120C160 40 320 40 480 120C640 200 800 200 960 120C1120 40 1280 40 1440 120C1520 160 1560 220 1600 280V600H0V120Z" fill="url(#paint0_linear_1_2)" fill-opacity="0.85"/>
<path d="M0 240C180 180 360 180 540 240C720 300 900 300 1080 240C1260 180 1440 180 1600 240V600H0V240Z" fill="${color}" fill-opacity="0.18"/>
<circle cx="1320" cy="150" r="140" fill="${color}" fill-opacity="0.12"/>
<circle cx="240" cy="120" r="90" fill="#FFFFFF" fill-opacity="0.06"/>
<circle cx="1120" cy="420" r="180" fill="#FFFFFF" fill-opacity="0.04"/>
<defs>
<linearGradient id="paint0_linear_1_2" x1="0" y1="0" x2="1600" y2="600" gradientUnits="userSpaceOnUse">
<stop stop-color="${color}"/>
<stop offset="1" stop-color="#212529"/>
</linearGradient>
</defs>
</svg>`)}`;
}
