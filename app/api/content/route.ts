import {NextResponse} from 'next/server';
import {listEvents,listNews} from '@/lib/content';
export async function GET(){return NextResponse.json({news:await listNews(),events:await listEvents()});}
