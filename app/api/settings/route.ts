import {NextResponse} from 'next/server';
import {readSettings,saveSettings} from '@/lib/settings';
export async function GET(){return NextResponse.json(await readSettings());}
export async function PUT(request:Request){try{await saveSettings(await request.json());return NextResponse.json({success:true});}catch(e){return NextResponse.json({success:false,message:e instanceof Error?e.message:'Unable to save settings'},{status:500});}}
