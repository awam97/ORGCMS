import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { del } from '@vercel/blob';

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getPool();
  if (!db) return NextResponse.json({ error: 'Database is not configured' }, { status: 503 });
  const [rows] = await db.query('SELECT file_path FROM media WHERE id=?', [id]);
  const filePath = (rows as {file_path:string}[])[0]?.file_path;
  const [result] = await db.query('DELETE FROM media WHERE id=?', [id]);
  if ((result as { affectedRows?: number }).affectedRows !== 1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if(filePath?.startsWith('http')){try{await del(filePath);}catch{}}else if (filePath?.startsWith('/uploads/')) { try { await unlink(path.join(process.cwd(), 'public', filePath.replace(/^\//, ''))); } catch {} }
  return NextResponse.json({ ok: true });
}
