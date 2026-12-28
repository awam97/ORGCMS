import { getPool } from './db';
import {cookies} from 'next/headers';
import type { ResultSetHeader } from 'mysql2/promise';
async function resolvedLocale(locale?:string){if(locale)return locale;const cookie=(await cookies()).get('orgcms_locale')?.value;if(cookie)return cookie==='en'?'en':'ar';const db=getPool();if(db){const [rows]=await db.query('SELECT `value` FROM settings WHERE `key`="default_locale" LIMIT 1');return (rows as {value:string}[])[0]?.value==='en'?'en':'ar';}return 'ar';}

export type Project = { id:number; slug:string; image:string|null; status:string; allow_enrollment:number; category:string|null; location:string|null; start_date:string|null; title:string; description:string|null };

export async function listProjects(locale?:string): Promise<Project[]> {
  const db = getPool();
  if (!db) return [];
  const [rows] = await db.query(`SELECT p.id,p.slug,p.image,p.status,p.allow_enrollment,p.category,p.location,p.start_date,COALESCE(t.title,p.slug) title,t.description FROM projects p LEFT JOIN project_translations t ON t.project_id=p.id AND t.locale=? ORDER BY p.created_at DESC`,[await resolvedLocale(locale)]);
  return rows as Project[];
}

export async function createProject(input: {title:string;description?:string;status?:string;category?:string;location?:string;start_date?:string|null}) {
  const db = getPool();
  if (!db) throw new Error('Database is not configured');
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute<ResultSetHeader>('INSERT INTO projects (slug,status,allow_enrollment,category,location,start_date,created_at,updated_at) VALUES (?,?,?,?,?,?,NOW(),NOW())', [input.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || `project-${Date.now()}`, input.status ?? 'ongoing', 0, input.category ?? '', input.location ?? '', input.start_date || null]);
    await connection.execute('INSERT INTO project_translations (project_id,locale,title,description) VALUES (?,?,?,?)', [result.insertId,'ar',input.title,input.description ?? '']);
    await connection.commit();
    return result.insertId;
  } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
}
export async function getProject(id:string,locale?:string){const db=getPool();if(!db)return null;const [rows]=await db.query(`SELECT p.id,p.slug,p.image,p.status,p.allow_enrollment,p.category,p.location,p.start_date,COALESCE(t.title,p.slug) title,t.description FROM projects p LEFT JOIN project_translations t ON t.project_id=p.id AND t.locale=? WHERE p.id=? LIMIT 1`,[await resolvedLocale(locale),id]);return (rows as Project[])[0]??null;}
