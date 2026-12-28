import type { RowDataPacket } from 'mysql2';
import { getPool } from './db';
import type { Locale } from './i18n';

type Timestamps = { created_at: string | null };
export type PublicProject = Timestamps & { id: number; slug: string; image: string | null; status: string; allow_enrollment: number; title: string | null; description: string | null };
export type PublicNews = Timestamps & { id: number; slug: string; image: string | null; title: string | null; content: string | null };
export type PublicEvent = Timestamps & { id: number; slug: string; image: string | null; event_date: string; location: string; title: string | null; details: string | null };
export type PublicSlider = { id: number; image: string; image_focus_x: number | null; image_focus_y: number | null; link: string | null; title: string | null; subtitle: string | null };
export type PublicMember = { id: number; image: string; facebook: string | null; twitter: string | null; linkedin: string | null; instagram: string | null; name: string | null; position: string | null };
export type Sponsor = { id: number; name: string; logo_path: string; website_url: string | null };
export type City = { id: number; name: string };

async function select<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  const pool = getPool();
  if (!pool) return [];
  const [rows] = await pool.query<RowDataPacket[]>(sql, params);
  return rows as T[];
}

/** Each content table joined to its translation. Order matches the original site. */
const SOURCES = {
  projects: { translations: 'project_translations', key: 'project_id', fields: ['title', 'description'], order: 'projects.id DESC' },
  news: { translations: 'news_translations', key: 'news_id', fields: ['title', 'content'], order: 'news.id DESC' },
  events: { translations: 'event_translations', key: 'event_id', fields: ['title', 'details'], order: 'events.id DESC' },
  sliders: { translations: 'slider_translations', key: 'slider_id', fields: ['title', 'subtitle'], order: 'sliders.id DESC' },
  team: { translations: 'team_translations', key: 'team_id', fields: ['name', 'position'], order: 'team.sort_order ASC' },
} as const;

type Filter = { where?: string; params?: unknown[]; limit?: number };

function translated<T>(table: keyof typeof SOURCES, locale: Locale, { where, params = [], limit }: Filter = {}) {
  const source = SOURCES[table];
  const fields = source.fields.map((field) => `tr.${field}`).join(', ');
  return select<T>(
    `SELECT ${table}.*, ${fields} FROM ${table}
     LEFT JOIN ${source.translations} tr ON tr.${source.key} = ${table}.id AND tr.locale = ?
     ${where ? `WHERE ${where}` : ''} ORDER BY ${source.order} ${limit ? `LIMIT ${Math.trunc(limit)}` : ''}`,
    [locale, ...params],
  );
}

export const listSliders = (locale: Locale) => translated<PublicSlider>('sliders', locale);
export const listTeam = (locale: Locale) => translated<PublicMember>('team', locale);
export const listProjects = (locale: Locale, limit?: number) => translated<PublicProject>('projects', locale, { limit });
export const listNews = (locale: Locale, limit?: number) => translated<PublicNews>('news', locale, { limit });
export const listEvents = (locale: Locale) => translated<PublicEvent>('events', locale);

export async function findProject(locale: Locale, slug: string) {
  return (await translated<PublicProject>('projects', locale, { where: 'projects.slug = ?', params: [slug] }))[0] ?? null;
}

export async function findNews(locale: Locale, slug: string) {
  return (await translated<PublicNews>('news', locale, { where: 'news.slug = ?', params: [slug] }))[0] ?? null;
}

export const recentNews = (locale: Locale, exceptSlug: string) =>
  translated<PublicNews>('news', locale, { where: 'news.slug != ?', params: [exceptSlug], limit: 5 });

/** Events are linked by id; older links by slug keep working. */
export async function findEvent(locale: Locale, identifier: string) {
  const wanted = identifier.trim();
  if (!wanted) return null;
  const find = async (where: string) => (await translated<PublicEvent>('events', locale, { where, params: [wanted] }))[0];
  return (/^\d+$/.test(wanted) ? await find('events.id = ?') : undefined) ?? (await find('events.slug = ?')) ?? null;
}

export const activeSponsors = () =>
  select<Sponsor>('SELECT * FROM sponsors WHERE is_active = 1 ORDER BY sort_order, id');

/** Some databases created by the original installer have no project_sponsors table: treat that as "no sponsors". */
export async function projectSponsors(projectId: number) {
  try {
    return await select<Sponsor>(
      `SELECT sponsors.* FROM sponsors JOIN project_sponsors ON project_sponsors.sponsor_id = sponsors.id
       WHERE project_sponsors.project_id = ? AND sponsors.is_active = 1 ORDER BY sponsors.sort_order, sponsors.id`,
      [projectId],
    );
  } catch (error) {
    if ((error as { code?: string }).code === 'ER_NO_SUCH_TABLE') return [];
    throw error;
  }
}

export const activeCities = () => select<City>('SELECT * FROM cities WHERE is_active = 1 ORDER BY sort_order, name');

export async function activeCityName(id: number) {
  return (await select<City>('SELECT * FROM cities WHERE id = ? AND is_active = 1', [id]))[0]?.name ?? null;
}
