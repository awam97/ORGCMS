import {NextResponse} from 'next/server';import {saveJoin} from '@/lib/forms';
export async function POST(request:Request){try{await saveJoin(await request.json());return NextResponse.json({success:true},{status:201});}catch(e){return NextResponse.json({success:false,message:e instanceof Error?e.message:'Unable to submit application'},{status:500});}}
