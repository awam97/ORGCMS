import { NextResponse } from 'next/server';
import { createProject, listProjects } from '@/lib/projects';

export async function GET() { return NextResponse.json(await listProjects()); }
export async function POST(request: Request) {
  try { const id = await createProject(await request.json()); return NextResponse.json({ success:true, id }, { status:201 }); }
  catch (error) { return NextResponse.json({ success:false, message:error instanceof Error ? error.message : 'Unable to save project' }, { status:500 }); }
}
