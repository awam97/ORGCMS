import type { NextRequest } from 'next/server';
import { NOT_FOUND, type Missing } from '@/lib/admin/redirect';
import { redirectWithFlash } from '@/lib/flash';

export async function GET(request: NextRequest) {
  const section = request.nextUrl.searchParams.get('section') ?? '';
  const missing = request.nextUrl.searchParams.get('missing') ?? '';
  return redirectWithFlash(
    /^[a-z]+(\/[a-z-]+)?$/.test(section) ? `/admin/${section}` : '/admin',
    Object.hasOwn(NOT_FOUND, missing) ? { error: NOT_FOUND[missing as Missing] } : {},
  );
}
