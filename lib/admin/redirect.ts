import { redirect } from 'next/navigation';
import { translator } from '../i18n';

const t = translator('ar');

/** Fixed texts, looked up by name so that a link cannot put its own words on the screen. */
export const NOT_FOUND = {
  news: 'News not found',
  project: 'Project not found',
  event: 'Event not found',
  slider: 'Slider not found',
  member: 'Member not found',
  sponsor: 'Sponsor not found',
  city_not_found: t('city_not_found'),
  admin_not_found: t('admin_not_found'),
  project_not_found: t('project_not_found'),
  event_not_found: t('event_not_found'),
  reset_token_invalid: t('reset_token_invalid'),
};

export type Missing = keyof typeof NOT_FOUND;

/** Back to another control panel page with a message. Pages cannot set cookies, so a route does it for them. */
export function redirectNotFound(section: string, missing: Missing): never {
  redirect(`/api/admin/not-found?section=${encodeURIComponent(section)}&missing=${missing}`);
}
