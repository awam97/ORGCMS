import {NextResponse} from 'next/server';import {getPool} from '@/lib/db';
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;const db=getPool();if(!db)return NextResponse.json({success:false,message:'قاعدة البيانات غير مهيأة'},{status:500});await db.execute('DELETE FROM projects WHERE id=?',[id]);return NextResponse.json({success:true});}
