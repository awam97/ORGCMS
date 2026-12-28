import type { ReactNode } from 'react';

export const dynamic = 'force-dynamic';

/** Each page supplies its own head and body, through <Panel> or <AuthPage>. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      {children}
    </html>
  );
}
