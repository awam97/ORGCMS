import { Fragment, type ReactNode } from 'react';
import type { Flash } from '@/lib/flash';
import { translator } from '@/lib/i18n';
import type { Site } from '@/lib/site';
import { numberFormat, url } from '@/lib/text';

/** The control panel is always in Arabic, as in the original. */
export const t = translator('ar');

/** Browser tab title: the screen, then the organization the panel belongs to. */
export const panelTitle = (title: string, site: Site) => `${title} - ${t('admin_panel')} ${site.value('website_title')}`.trim();

const has = (value?: string) => (value ?? '').trim() !== '';

export function Notifications({ flash }: { flash: Flash }) {
  const messages = [
    { text: flash.success, style: 'alert-success', icon: 'bi-check-circle-fill' },
    { text: flash.error, style: 'alert-danger', icon: 'bi-x-circle-fill' },
  ];
  return messages.map(({ text, style, icon }) =>
    text ? (
      <div key={style} className={`alert ${style} border-0 shadow-sm rounded-4 mb-4 d-flex align-items-center gap-2`}>
        <i className={`bi ${icon}`}></i>
        <div>{text}</div>
      </div>
    ) : null,
  );
}

/** Some screens repeat the message above their own content, as in the original. */
export function PageAlert({ type, text }: { type: 'success' | 'danger'; text?: string }) {
  return text ? <div className={`alert alert-${type} border-0 shadow-sm rounded-4 mb-4`}>{text}</div> : null;
}

/** "Add" button that opens the form in the shared window. */
export function AddLink({ href, icon = 'bi-plus-lg', label, titled = true }: { href: string; icon?: string; label: string; titled?: boolean }) {
  return (
    <a href={url(href)} className="btn btn-primary ajax-form rounded-pill px-4 py-2 shadow-sm" title={titled ? label : undefined}>
      <i className={`bi ${icon} me-2`}></i>
      {` ${label}`}
    </a>
  );
}

export function PageHero({ icon, title, description, children }: { icon: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="page-hero admin-table-container mb-4 position-relative">
      <div className="page-hero-content position-relative">
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
          <div className="d-flex align-items-center">
            <div className="page-hero-icon bg-primary p-3 rounded-4 me-3 flex-shrink-0">
              <i className={`bi ${icon} text-white fs-3`}></i>
            </div>
            <div>
              <h3 className="fw-bold mb-0">{title}</h3>
              {has(description) ? <p className="text-muted small mb-0">{description}</p> : null}
            </div>
          </div>
          {children ? <div className="d-flex align-items-center gap-2">{children}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, message, addHref, addIcon = 'bi-plus-lg' }: { icon: string; title: string; message: string; addHref: string; addIcon?: string }) {
  return (
    <div className="empty-state rounded-5 shadow-sm bg-white border-0 p-5 text-center">
      <div className="bg-primary-subtle d-inline-flex p-4 rounded-circle mb-4">
        <i className={`bi ${icon} fs-1 text-primary`}></i>
      </div>
      <h3 className="fw-bold">{title}</h3>
      <p className="text-muted mb-4">{message}</p>
      <a href={url(addHref)} className="btn btn-primary rounded-pill px-4 ajax-form">
        <i className={`bi ${addIcon} me-2`}></i>
        {` ${t('add_new')}`}
      </a>
    </div>
  );
}

type ThumbnailCard = {
  className?: string;
  image: string;
  fallback: string;
  height: string;
  position?: string;
  topLeft?: ReactNode;
  topRight?: ReactNode;
  bottom?: ReactNode;
  children: ReactNode;
};

const CARD = 'card h-100 border-0 shadow-sm rounded-5 overflow-hidden hover-lift bg-white';

export function ThumbnailCard({ className = '', image, fallback, height, position = '50% 50%', topLeft, topRight, bottom, children }: ThumbnailCard) {
  return (
    <div className={`${CARD} ${className}`.trim()}>
      <div className="position-relative">
        <img src={image} className="card-img-top" style={{ height, objectFit: 'cover', objectPosition: position }} data-fallback={fallback} />
        {topLeft ? <div className="position-absolute top-0 start-0 m-3">{topLeft}</div> : null}
        {topRight ? <div className="position-absolute top-0 end-0 m-3">{topRight}</div> : null}
        {bottom ? <div className="position-absolute bottom-0 start-0 w-100 p-3 bg-gradient-dark">{bottom}</div> : null}
      </div>
      <div className="card-body p-4">{children}</div>
    </div>
  );
}

export function PlainCard({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={className}>
      <div className="card-body p-4 h-100">{children}</div>
    </div>
  );
}

export function DashboardCounter({ icon, label, value, style }: { icon: string; label: string; value: number; style: string }) {
  return (
    <div className="stat-card h-100">
      <div className={`stat-icon ${style}`}>
        <i className={`bi ${icon}`}></i>
      </div>
      <h6 className="text-secondary mb-1">{label}</h6>
      <h2 className="fw-bold mb-0">{numberFormat(value)}</h2>
    </div>
  );
}

export function DashboardSection({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return (
    <div className="dashboard-section h-100">
      <div className="dashboard-section-header">
        <h5 className="dashboard-section-title">{title}</h5>
        <span className="dashboard-section-icon">
          <i className={`bi ${icon}`}></i>
        </span>
      </div>
      <div>{children}</div>
    </div>
  );
}

export type Tab = { id: string; icon: string; label: string };

export function VerticalTabs({ tabs, active, children }: { tabs: Tab[]; active: string; children: ReactNode }) {
  return (
    <div className="row g-4 vertical-settings-tabs">
      <div className="col-lg-3 vertical-settings-nav">
        <div className="card border-0 shadow-sm rounded-5 overflow-hidden sticky-top" style={{ top: '100px' }}>
          <div className="p-3">
            <div className="nav flex-column nav-pills gap-2" role="tablist" aria-orientation="vertical">
              {tabs.map((tab) => (
                <Fragment key={tab.id}>
                  <button
                    className={`nav-link ${tab.id === active ? 'active' : ''} rounded-4 py-3 text-start`}
                    data-bs-toggle="pill"
                    data-bs-target={`#${tab.id}`}
                    type="button"
                    role="tab"
                  >
                    <i className={`bi ${tab.icon} me-2`}></i>
                    {` ${tab.label}`}
                  </button>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-9 vertical-settings-content">
        <div className="tab-content">{children}</div>
      </div>
    </div>
  );
}

/** "2026-12-28" from a database date. */
export const day = (value: string | null): string => (value ?? '').slice(0, 10);
