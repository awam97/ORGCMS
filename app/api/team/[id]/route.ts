import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getPool();
  if (!db) return NextResponse.json({ error: 'Database is not configured' }, { status: 503 });
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query('DELETE FROM team_translations WHERE team_id=?', [id]);
    const [result] = await connection.query('DELETE FROM team WHERE id=?', [id]);
    await connection.commit();
    if ((result as { affectedRows?: number }).affectedRows !== 1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    await connection.rollback();
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Delete failed' }, { status: 500 });
  } finally { connection.release(); }
}
