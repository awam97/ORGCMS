import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';

export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){const db=getPool();if(!db)return NextResponse.json({error:'Database is not configured'},{status:503});const {id}=await params;const [rows]=await db.query('SELECT t.id,t.image,COALESCE(tt.name,"") name,COALESCE(tt.position,"") position FROM team t LEFT JOIN team_translations tt ON tt.team_id=t.id AND tt.locale="ar" WHERE t.id=?',[id]);return NextResponse.json((rows as unknown[])[0]??null);}
export async function PUT(request:Request,{params}:{params:Promise<{id:string}>}){const db=getPool();if(!db)return NextResponse.json({error:'Database is not configured'},{status:503});const {id}=await params;const b=await request.json();if(!b.name||!b.position)return NextResponse.json({error:'الاسم والمنصب مطلوبان'},{status:400});await db.query('UPDATE team SET image=?,updated_at=NOW() WHERE id=?',[b.image||'',id]);await db.query('UPDATE team_translations SET name=?,position=? WHERE team_id=? AND locale="ar"',[b.name,b.position,id]);return NextResponse.json({ok:true});}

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
