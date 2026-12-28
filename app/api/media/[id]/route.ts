import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getPool();
  if (!db) return NextResponse.json({ error: 'Database is not configured' }, { status: 503 });
  const [result] = await db.query('DELETE FROM media WHERE id=?', [id]);
  if ((result as { affectedRows?: number }).affectedRows !== 1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
