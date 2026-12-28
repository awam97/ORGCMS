import type { NextRequest } from 'next/server';
import { redirectWithFlash } from '@/lib/flash';
import { getLocale, translator } from '@/lib/i18n';
import { findProject } from '@/lib/public-data';
import { enroll, forbidden, insert } from '@/lib/public-forms';
import { isSameOrigin } from '@/lib/request';

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  if (!isSameOrigin(request)) return forbidden();
  const locale = await getLocale();
  const t = translator(locale);
  const project = await findProject(locale, decodeURIComponent((await params).slug));
  if (!project) return new Response('Not found', { status: 404 });

  const page = `/projects/${encodeURIComponent(project.slug)}`;
  if (!project.allow_enrollment) return redirectWithFlash(page, { error: t('enrollment_closed') });
  const result = await enroll({
    request, t,
    bucket: `enroll|${project.id}`,
    reason: { max: 2000 },
    save: async ({ city, ...row }, message) => {
      try {
        await insert('project_registrations', { project_id: project.id, ...row, city, message });
      } catch (error) {
        // Some databases created by the original installer have no city column: keep the registration.
        if ((error as { code?: string }).code !== 'ER_BAD_FIELD_ERROR') throw error;
        await insert('project_registrations', { project_id: project.id, ...row, message });
      }
    },
  });
  return redirectWithFlash(page, result.success ? { success: result.message } : { error: result.message, old: result.old });
}
