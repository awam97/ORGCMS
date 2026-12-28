import { getPool } from './db';
import {cookies} from 'next/headers';
async function resolvedLocale(locale?:string){return locale??((await cookies()).get('orgcms_locale')?.value==='en'?'en':'ar');}

export type NewsItem={id:number;slug:string;image:string|null;title:string;content:string|null;created_at:string|null};
export type EventItem={id:number;slug:string;event_date:string;location:string;image:string|null;title:string;details:string|null};

export async function listNews(locale?:string):Promise<NewsItem[]>{const db=getPool();if(!db)return[];const [rows]=await db.query(`SELECT n.id,n.slug,n.image,n.created_at,COALESCE(t.title,n.slug) title,t.content FROM news n LEFT JOIN news_translations t ON t.news_id=n.id AND t.locale=? ORDER BY n.created_at DESC`,[await resolvedLocale(locale)]);return rows as NewsItem[];}
export async function listEvents(locale?:string):Promise<EventItem[]>{const db=getPool();if(!db)return[];const [rows]=await db.query(`SELECT e.id,e.slug,e.event_date,e.location,e.image,COALESCE(t.title,e.slug) title,t.details FROM events e LEFT JOIN event_translations t ON t.event_id=e.id AND t.locale=? ORDER BY e.event_date ASC`,[await resolvedLocale(locale)]);return rows as EventItem[];}
export async function getNews(slug:string,locale?:string){const db=getPool();if(!db)return null;const [rows]=await db.query(`SELECT n.id,n.slug,n.image,n.created_at,COALESCE(t.title,n.slug) title,t.content FROM news n LEFT JOIN news_translations t ON t.news_id=n.id AND t.locale=? WHERE n.slug=? LIMIT 1`,[await resolvedLocale(locale),slug]);return (rows as NewsItem[])[0]??null;}
export async function getEvent(slug:string,locale?:string){const db=getPool();if(!db)return null;const [rows]=await db.query(`SELECT e.id,e.slug,e.event_date,e.location,e.image,COALESCE(t.title,e.slug) title,t.details FROM events e LEFT JOIN event_translations t ON t.event_id=e.id AND t.locale=? WHERE e.slug=? LIMIT 1`,[await resolvedLocale(locale),slug]);return (rows as EventItem[])[0]??null;}
