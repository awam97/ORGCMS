import { first, rows, type Row } from './db';

export const CONTENT = {
  news: { translations: 'news_translations', key: 'news_id', order: 'news.id DESC' },
  projects: { translations: 'project_translations', key: 'project_id', order: 'projects.id DESC' },
  events: { translations: 'event_translations', key: 'event_id', order: 'events.id DESC' },
  sliders: { translations: 'slider_translations', key: 'slider_id', order: 'sliders.sort_order, sliders.id' },
  team: { translations: 'team_translations', key: 'team_id', order: 'team.sort_order, team.id' },
};

export type ContentTable = keyof typeof CONTENT;

const FIELDS: Record<ContentTable, string[]> = {
  news: ['title', 'content'],
  projects: ['title', 'description'],
  events: ['title', 'details'],
  sliders: ['title', 'subtitle'],
  team: ['name', 'position'],
};

function select(table: ContentTable): string {
  const { translations, key } = CONTENT[table];
  const fields = FIELDS[table].map((field) => `texts.${field}`).join(', ');
  return `SELECT ${table}.*, ${fields} FROM ${table} LEFT JOIN ${translations} texts ON texts.${key} = ${table}.id AND texts.locale = 'ar'`;
}

/** Records with their Arabic texts, in the order the original lists them. */
export function listTranslated(table: ContentTable, limit?: number): Promise<Row[]> {
  return rows(`${select(table)} ORDER BY ${CONTENT[table].order}${limit ? ` LIMIT ${limit}` : ''}`);
}

export function translated(table: ContentTable, id: number): Promise<Row | null> {
  return first(`${select(table)} WHERE ${table}.id = ?`, [id]);
}

export async function registrationCounts(table: 'projects' | 'events'): Promise<Record<number, number>> {
  const name = table === 'projects' ? 'project' : 'event';
  const counts = await rows(`SELECT ${name}_id AS id, COUNT(*) AS total FROM ${name}_registrations GROUP BY ${name}_id`);
  return Object.fromEntries(counts.map((row) => [row.id, Number(row.total)]));
}

export function activeCities(): Promise<Row[]> {
  return rows('SELECT * FROM cities WHERE is_active = 1 ORDER BY sort_order, name');
}

export async function dashboard() {
  const [totals, recentUsers, recentNews, recentProjects, recentEvents] = await Promise.all([
    first(`SELECT (SELECT COUNT(*) FROM news) AS news, (SELECT COUNT(*) FROM projects) AS projects, (SELECT COUNT(*) FROM events) AS events,
      (SELECT COUNT(*) FROM team) AS team, (SELECT COUNT(DISTINCT ip_address) FROM site_visits) AS visitors, (SELECT SUM(visit_count) FROM site_visits) AS visits`),
    rows("SELECT * FROM users WHERE role = 'admin' ORDER BY created_at DESC NULLS LAST, id LIMIT 5"),
    listTranslated('news', 5),
    listTranslated('projects', 5),
    listTranslated('events', 5),
  ]);
  const count = (name: string) => Number(totals?.[name] ?? 0);
  const stats = { news: count('news'), projects: count('projects'), events: count('events'), team: count('team'), visitors: count('visitors'), visits: count('visits') };
  return { stats, recentUsers, recentNews, recentProjects, recentEvents };
}

/** Visits by address, with the last page each one opened. */
export function visitsByAddress(): Promise<Row[]> {
  return rows(`SELECT v.ip_address, v.visit_count AS total_hits, v.last_seen_at, COALESCE(l.visited_path, v.last_path) AS visited_pages
    FROM site_visits v
    LEFT JOIN (SELECT ip_address, MAX(id) AS id FROM site_visit_logs GROUP BY ip_address) latest ON latest.ip_address = v.ip_address
    LEFT JOIN site_visit_logs l ON l.id = latest.id
    ORDER BY v.last_seen_at DESC NULLS LAST, v.id`);
}
