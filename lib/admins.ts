import {getPool} from './db';
export async function listAdmins(){const db=getPool();if(!db)return[];const [rows]=await db.query('SELECT id,display_name,username,email,role,two_factor_enabled,created_at FROM users ORDER BY id');return rows as {id:number;display_name:string|null;username:string;email:string;role:string;two_factor_enabled:number;created_at:string|null}[];}
