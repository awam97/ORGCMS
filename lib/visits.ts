import { createHash } from 'node:crypto';
import type { RowDataPacket } from 'mysql2';
import { getPool } from './db';
import { parseDate } from './text';
import { sqlNow } from './request';

const BOT = /bot|crawler|spider|slurp|bingpreview|headless|facebookexternalhit|curl|wget|python-requests|uptimerobot|semrush|ahrefs/i;
const NEW_VISIT_AFTER_MS = 30 * 60 * 1000;

/** Keeps one visitor row and one log row per address, as the visit report expects. */
export async function recordVisit(rawPath: string, ip: string, agent: string): Promise<void> {
  const pool = getPool();
  if (!pool || ip === '' || agent === '' || BOT.test(agent)) return;
  const path = (rawPath.replace(/^\/+/, '') || 'home').slice(0, 255);
  const userAgent = agent.slice(0, 255);
  const visitorKey = createHash('sha256').update(ip).digest('hex');
  const now = sqlNow();

  const [visits] = await pool.query<RowDataPacket[]>('SELECT id, last_seen_at FROM site_visits WHERE ip_address = ? ORDER BY last_seen_at DESC LIMIT 1', [ip]);
  if (visits[0]) {
    const isNewVisit = Date.now() - parseDate(visits[0].last_seen_at).getTime() >= NEW_VISIT_AFTER_MS;
    await pool.execute(
      'UPDATE site_visits SET visitor_key = ?, user_agent = ?, last_path = ?, visit_count = visit_count + ?, last_seen_at = ? WHERE id = ?',
      [visitorKey, userAgent, path, isNewVisit ? 1 : 0, now, visits[0].id],
    );
  } else {
    await pool.execute(
      'INSERT INTO site_visits (visitor_key, ip_address, user_agent, first_path, last_path, visit_count, first_seen_at, last_seen_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)',
      [visitorKey, ip, userAgent, path, path, now, now],
    );
  }

  const [logs] = await pool.query<RowDataPacket[]>('SELECT id, visited_path FROM site_visit_logs WHERE ip_address = ? ORDER BY visited_at DESC', [ip]);
  if (logs.length === 0) {
    await pool.execute(
      'INSERT INTO site_visit_logs (visitor_key, ip_address, user_agent, visited_path, visited_at) VALUES (?, ?, ?, ?, ?)',
      [visitorKey, ip, userAgent, path, now],
    );
    return;
  }
  const paths = new Set(logs.flatMap((log) => String(log.visited_path ?? '').split('|').map((part) => part.trim()).filter(Boolean)));
  paths.add(path);
  await pool.execute(
    'UPDATE site_visit_logs SET visitor_key = ?, user_agent = ?, visited_path = ?, visited_at = ? WHERE id = ?',
    [visitorKey, userAgent, [...paths].slice(0, 8).join(' | '), now, logs[0].id],
  );
  if (logs.length > 1) await pool.query('DELETE FROM site_visit_logs WHERE id IN (?)', [logs.slice(1).map((log) => log.id)]);
}
