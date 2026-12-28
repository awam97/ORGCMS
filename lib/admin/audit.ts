import { clientIp, sqlNow } from '../request';
import { insert, type Row } from './db';

export type Audit = (action: string, subject: string, id: number | null, details?: Record<string, unknown>) => Promise<void>;

/** Writes to the activity log. A failure there never undoes the change itself. */
export function auditor(request: Request, admin: Row | null): Audit {
  return async (action, subject, id, details) => {
    try {
      await insert('audit_logs', {
        admin_id: admin?.id ?? null,
        username: admin?.username ?? null,
        action,
        subject_type: subject,
        subject_id: id,
        details: details ? JSON.stringify(details) : null,
        ip_address: clientIp(request.headers),
        user_agent: (request.headers.get('user-agent') ?? '').slice(0, 255),
        created_at: sqlNow(),
      });
    } catch (error) {
      console.error('Activity not logged', error);
    }
  };
}
