import { revalidatePath } from 'next/cache';
import type { NextRequest } from 'next/server';
import { actions, type Context } from '@/lib/admin/actions';
import { auditor } from '@/lib/admin/audit';
import { currentAdmin } from '@/lib/admin/auth';
import { authActions } from '@/lib/admin/auth-actions';
import { readForm } from '@/lib/admin/form';
import { isSameOrigin } from '@/lib/request';

/** Every control panel form is posted to its original address under /admin; the middleware sends it here. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ action: string[] }> }) {
  if (!isSameOrigin(request)) return new Response('Forbidden', { status: 403 });
  const parts = (await params).action;
  const id = /^\d{1,10}$/.test(parts.at(-1)!) ? Number(parts.pop()) : null;
  const name = parts.join('/');

  if (id === null && Object.hasOwn(authActions, name)) return authActions[name](request, await readForm(request));

  const admin = await currentAdmin();
  const ajax = request.headers.get('x-requested-with')?.toLowerCase() === 'xmlhttprequest';
  if (!admin)
    return ajax ? Response.json({ success: false, message: 'Unauthorized' }, { status: 401 }) : new Response(null, { status: 303, headers: { Location: '/admin/login' } });

  const action = Object.hasOwn(actions, name) ? actions[name] : undefined;
  if (!action || action.takesId !== (id !== null)) return new Response('Not found', { status: 404 });
  const context: Context = { request, admin, ajax, form: await readForm(request), id: id ?? 0, audit: auditor(request, admin) };
  const response = await action.run(context);
  // Visitors read the public pages from a cache: make them again with what was just changed.
  revalidatePath('/', 'layout');
  return response;
}
