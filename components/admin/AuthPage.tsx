import type { ReactNode } from 'react';
import type { Flash } from '@/lib/flash';
import { getSite, primaryColor } from '@/lib/site';
import { panelTitle } from './parts';

export function FontLinks() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    </>
  );
}

type Props = { title: string; icon: string; hint: string; flash: Flash; twoFactor?: boolean; children: ReactNode };

/** The plain card used for the two-factor code and for resetting a password. */
export default async function AuthPage({ title, icon, hint, flash, twoFactor, children }: Props) {
  const site = await getSite();
  return (
    <>
      <head>
        <title>{panelTitle(title, site)}</title>
        <FontLinks />
        <link rel="stylesheet" href="/assets/vendor/bootstrap/bootstrap.rtl.min.css" />
        <link rel="stylesheet" href="/assets/vendor/bootstrap-icons/font/bootstrap-icons.min.css" />
        <link rel="stylesheet" href="/assets/css/admin-auth.css" />
      </head>
      <body className={twoFactor ? 'two-factor' : undefined} style={{ '--primary-color': primaryColor(site) } as React.CSSProperties}>
        <div className={`${twoFactor ? 'card-2fa' : 'card-reset'} p-4 p-md-5`}>
          <div className="text-center mb-4">
            <i className={`bi ${icon} display-4 text-danger`}></i>
            <h3 className="fw-bold mt-3 mb-2">{title}</h3>
            <p className="text-muted mb-0">{hint}</p>
          </div>
          {flash.error ? <div className="alert alert-danger border-0 rounded-4">{flash.error}</div> : null}
          {flash.success ? <div className="alert alert-success border-0 rounded-4">{flash.success}</div> : null}
          {children}
        </div>
      </body>
    </>
  );
}
