import {NextResponse} from 'next/server';import {saveContact} from '@/lib/forms';
export async function POST(request:Request){try{await saveContact(await request.json());return NextResponse.json({success:true},{status:201});}catch(e){return NextResponse.json({success:false,message:e instanceof Error?e.message:'Unable to send message'},{status:500});}}
