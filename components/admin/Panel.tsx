import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import { displayName, requireAdmin } from '@/lib/admin/auth';
import { readFlash } from '@/lib/flash';
import { PATH_HEADER } from '@/lib/request';
import { DEFAULT_SECONDARY_COLOR, DEFAULT_WHITE_LOGO, getSite, primaryColor } from '@/lib/site';
import { IMAGE_FALLBACK, avatar, hexToRgb, url } from '@/lib/text';
import { Notifications, panelTitle, t } from './parts';

const MENU = [
  { href: 'admin', icon: 'bi-speedometer2', label: 'dashboard' },
  { href: 'admin/news', icon: 'bi-newspaper', label: 'manage_news' },
  { href: 'admin/projects', icon: 'bi-folder', label: 'manage_projects' },
  { href: 'admin/events', icon: 'bi-calendar-event', label: 'manage_events' },
  { href: 'admin/team', icon: 'bi-people', label: 'manage_team' },
  { href: 'admin/sponsors', icon: 'bi-award', label: 'manage_sponsors' },
  { href: 'admin/sliders', icon: 'bi-images', label: 'manage_sliders' },
  { href: 'admin/media', icon: 'bi-collection-play', label: 'media_library' },
  { href: 'admin/messages', icon: 'bi-chat-dots', label: 'manage_messages' },
  { href: 'admin/settings', icon: 'bi-gear', label: 'settings' },
  { href: 'admin/visits', icon: 'bi-geo-alt', label: 'visit_logs' },
  { href: 'admin/admins', icon: 'bi-person-gear', label: 'manage_admins' },
  { href: 'admin/cities', icon: 'bi-geo-alt', label: 'manage_cities' },
];

/** An entry stays marked on every page of its section. */
const isActive = (path: string, href: string) => (href === 'admin' ? path === '/admin' : path.startsWith(`/${href}`));

type Props = {
  title: string;
  children: ReactNode;
  /** Scripts of this screen, loaded after the shared ones. */
  scripts?: ReactNode;
};

/** The control panel frame: menu, top bar, messages and the shared form and media windows. */
export default async function Panel({ title, children, scripts }: Props) {
  const admin = await requireAdmin();
  const [site, flash, requestHeaders] = await Promise.all([getSite(), readFlash(), headers()]);
  const path = requestHeaders.get(PATH_HEADER) ?? '';
  const primary = primaryColor(site);
  const secondary = site.value('secondary_color', DEFAULT_SECONDARY_COLOR);
  const adminWhiteLogoUrl = url(site.value('white_logo_path', DEFAULT_WHITE_LOGO).trim());
  const faviconUrl = url(site.value('favicon_path', 'favicon.ico').trim());
  const adminName = displayName(admin);
  const adminAvatar = avatar(admin.avatar_path, adminName, primary);
  const colors = { '--admin-primary': primary, '--admin-secondary': secondary, '--admin-primary-rgb': hexToRgb(primary), '--admin-secondary-rgb': hexToRgb(secondary) };

  return (
    <>
      <head>
        <title>{panelTitle(title, site)}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <link rel="icon" href={faviconUrl} type="image/x-icon" />
        <link rel="shortcut icon" href={faviconUrl} type="image/x-icon" />
        <link rel="stylesheet" href="/assets/vendor/bootstrap-icons/font/bootstrap-icons.min.css" />
        <link rel="stylesheet" href="/assets/vendor/bootstrap/bootstrap.rtl.min.css" />
        <link rel="stylesheet" href="/assets/css/admin_modern.css" />
        <script dangerouslySetInnerHTML={{ __html: IMAGE_FALLBACK }} />
      </head>
      <body className="is-loading" style={colors as React.CSSProperties} suppressHydrationWarning>
        <div className="d-flex" id="wrapper">
          <div id="sidebar-overlay"></div>
          <div id="sidebar-wrapper">
            <div className="sidebar-heading">
              <img src={adminWhiteLogoUrl} alt={site.value('website_title', 'Organization Website')} data-fallback={url(DEFAULT_WHITE_LOGO)} />
            </div>
            <div className="list-group list-group-flush mt-3">
              {MENU.map(({ href, icon, label }) => (
                <a key={href} href={url(href)} className={`list-group-item list-group-item-action ${isActive(path, href) ? 'active' : ''}`}>
                  <i className={`bi ${icon}`}></i>
                  {` ${t(label)}`}
                </a>
              ))}
              <div className="mt-5 pt-5 border-top border-secondary mx-3"></div>
              <a href={'/'} target="_blank" className="list-group-item list-group-item-action">
                {' '}
                <i className="bi bi-globe"></i> {t('view_website')}{' '}
              </a>
              <form action={url('admin/login/logout')} method="post" className="m-0 mt-4">
                <button type="submit" className="list-group-item list-group-item-action text-danger w-100 text-start border-0 bg-transparent">
                  {' '}
                  <i className="bi bi-box-arrow-right"></i> {t('logout')}{' '}
                </button>
              </form>
            </div>
          </div>
          <div id="page-content-wrapper">
            <nav className="navbar admin-navbar sticky-top">
              <div className="container-fluid">
                <div className="d-flex align-items-center">
                  <button className="btn btn-light me-3 d-xxl-none" id="menu-toggle">
                    {' '}
                    <i className="bi bi-list fs-4"></i>{' '}
                  </button>
                  {/* The original shows no title here, although it has a place for one. */}
                  <h4 className="mb-0 fw-bold"></h4>
                </div>
                <div className="d-flex align-items-center">
                  <div className="dropdown">
                    <a
                      href="#"
                      className="d-flex align-items-center text-decoration-none dropdown-toggle text-dark"
                      id="dropdownUser"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      {' '}
                      <img src={adminAvatar} alt={adminName} width="32" height="32" className="rounded-circle me-2" style={{ objectFit: 'cover' }} />{' '}
                      <span className="d-none d-sm-inline mx-1 fw-bold">{adminName}</span>{' '}
                    </a>
                    <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-3" aria-labelledby="dropdownUser">
                      <li>
                        <a className="dropdown-item" href={url('admin/profile')}>
                          <i className="bi bi-person me-2"></i> {t('profile')}
                        </a>
                      </li>
                      <li>
                        <a className="dropdown-item" href={url('admin/settings')}>
                          <i className="bi bi-gear me-2"></i> {t('settings')}
                        </a>
                      </li>
                      <li>
                        <hr className="dropdown-divider" />
                      </li>
                      <li>
                        <form action={url('admin/login/logout')} method="post" className="m-0">
                          <button type="submit" className="dropdown-item text-danger">
                            {' '}
                            <i className="bi bi-box-arrow-right me-2"></i> {t('logout')}{' '}
                          </button>
                        </form>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </nav>
            <div className="container-fluid p-4 p-lg-5 admin-content">
              <Notifications flash={flash} />
              {children}
            </div>
          </div>
        </div>
        <div className="global-loading-overlay" id="globalLoadingOverlay" aria-hidden="true">
          <div className="spinner-border text-white" role="status">
            <span className="visually-hidden">{t('loading')}</span>
          </div>
        </div>
        <div className="modal fade" id="adminModal" tabIndex={-1} aria-labelledby="adminModalLabel" aria-hidden="true">
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header modal-header-brand">
                <div className="modal-header-stack">
                  <h5 className="modal-title fw-bold mb-0" id="adminModalLabel"></h5>
                </div>
                <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div className="modal-body" id="adminModalBody">
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">{t('loading')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="modal fade" id="mediaLibraryModal" tabIndex={-1} style={{ zIndex: '9999' }}>
          <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header modal-header-brand">
                <div className="modal-header-stack">
                  <h5 className="modal-title fw-bold mb-0">{t('media_library')}</h5>
                </div>
                <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <div className="modal-body-inner">
                  <div className="mb-3">
                    <ul className="nav nav-pills nav-fill gap-2" role="tablist">
                      <li className="nav-item" role="presentation">
                        <button
                          className="nav-link active rounded-pill"
                          data-bs-toggle="tab"
                          data-bs-target="#browseMedia"
                          type="button"
                          role="tab"
                          aria-controls="browseMedia"
                          aria-selected="true"
                        >
                          {' '}
                          {t('browse_media')}{' '}
                        </button>
                      </li>
                      <li className="nav-item" role="presentation">
                        <button
                          className="nav-link rounded-pill"
                          data-bs-toggle="tab"
                          data-bs-target="#uploadMediaTab"
                          type="button"
                          role="tab"
                          aria-controls="uploadMediaTab"
                          aria-selected="false"
                        >
                          {' '}
                          {t('upload_new_file')}{' '}
                        </button>
                      </li>
                    </ul>
                  </div>
                  <div className="tab-content pt-2">
                    <div id="browseMedia" className="tab-pane fade show active" role="tabpanel">
                      <div className="row g-3" id="mediaPickerGrid" style={{ maxHeight: '500px', overflowY: 'auto' }}></div>
                    </div>
                    <div id="uploadMediaTab" className="tab-pane fade" role="tabpanel">
                      <div className="modal-section">
                        <div className="modal-section-title">
                          <i className="bi bi-cloud-arrow-up"></i> <span>{t('upload_new_file')}</span>
                        </div>
                        <label
                          htmlFor="pickerFileInput"
                          className="upload-area p-5 border-2 border-dashed rounded-4 text-center bg-light mb-0 cursor-pointer d-block"
                          id="pickerDropZone"
                        >
                          {' '}
                          <i className="bi bi-cloud-arrow-up display-3 text-primary mb-3"></i>
                          <p className="mb-0 text-muted">{t('drop_files_here')}</p>
                          <input type="file" id="pickerFileInput" className="d-none" />{' '}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <script src="/assets/vendor/bootstrap/bootstrap.bundle.min.js" />
        <script src="/assets/vendor/tinymce/tinymce.min.js" />
        <script src="/assets/js/admin.js" />
        {scripts}
      </body>
    </>
  );
}
