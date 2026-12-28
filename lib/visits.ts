import { createHash } from 'node:crypto';
import { getPool, query } from './db';
import { sqlNow } from './request';

const BOT = /bot|crawler|spider|slurp|bingpreview|headless|facebookexternalhit|curl|wget|python-requests|uptimerobot|semrush|ahrefs/i;

/** Keeps one visitor row and one log row per address, as the visit report expects. A return after 30 minutes is a new visit. */
export async function recordVisit(rawPath: string, ip: string, agent: string): Promise<void> {
  const pool = getPool();
  if (!pool || ip === '' || agent === '' || BOT.test(agent)) return;
  const path = (rawPath.replace(/^\/+/, '') || 'home').slice(0, 255);
  const userAgent = agent.slice(0, 255);
  const visitorKey = createHash('sha256').update(ip).digest('hex');
  const now = sqlNow();

  await query(
    pool,
    `WITH visit AS (
       INSERT INTO site_visits AS v (visitor_key, ip_address, user_agent, first_path, last_path, first_seen_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (visitor_key) DO UPDATE SET
         user_agent = EXCLUDED.user_agent,
         last_path = EXCLUDED.last_path,
         visit_count = v.visit_count + CASE WHEN EXCLUDED.last_seen_at - v.last_seen_at >= interval '30 minutes' THEN 1 ELSE 0 END,
         last_seen_at = EXCLUDED.last_seen_at
     )
     INSERT INTO site_visit_logs AS l (visitor_key, ip_address, user_agent, visited_path, visited_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (visitor_key) DO UPDATE SET
       user_agent = EXCLUDED.user_agent,
       visited_at = EXCLUDED.visited_at,
       visited_path = CASE
         WHEN EXCLUDED.visited_path = ANY(string_to_array(l.visited_path, ' | ')) OR cardinality(string_to_array(l.visited_path, ' | ')) >= 8 THEN l.visited_path
         ELSE l.visited_path || ' | ' || EXCLUDED.visited_path
       END`,
    [visitorKey, ip, userAgent, path, path, now, now, visitorKey, ip, userAgent, path, now],
  );
}
