import {NextRequest,NextResponse} from 'next/server';
export function middleware(request:NextRequest){if(request.nextUrl.pathname.startsWith('/admin')&&!request.cookies.get('orgcms_session')){if(request.nextUrl.pathname==='/admin/login')return NextResponse.next();return NextResponse.redirect(new URL('/admin/login',request.url));}return NextResponse.next();}
export const config={matcher:['/admin/:path*']};
