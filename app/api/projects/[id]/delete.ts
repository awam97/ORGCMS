import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}){const db=getPool();if(!db)return NextResponse.json({error:'Database is not configured'},{status:503});const {id}=await params;await db.query('DELETE FROM projects WHERE id=?',[id]);return NextResponse.json({ok:true});}
