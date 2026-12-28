import {NextResponse} from 'next/server';
export async function GET(request:Request,{params}:{params:Promise<{locale:string}>}){const {locale}=await params;const response=NextResponse.redirect(new URL('/',request.url));response.cookies.set('orgcms_locale',locale==='en'?'en':'ar',{httpOnly:false,sameSite:'lax',path:'/',maxAge:60*60*24*365});return response;}
