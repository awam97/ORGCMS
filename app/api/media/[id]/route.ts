import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const db = getPool();
  if (!db) return NextResponse.json({ error: 'Database is not configured' }, { status: 503 });
  const [result] = await db.query('DELETE FROM media WHERE id=?', [params.id]);
  if ((result as { affectedRows?: number }).affectedRows !== 1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
