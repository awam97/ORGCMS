import { redirectWithFlash } from '../flash';
import { translator } from '../i18n';
import { sqlNow } from '../request';
import { SETUP_COOKIE, SESSION_COOKIE, SESSION_SECONDS, SETUP_SECONDS, signToken } from '../session';
import { getSite } from '../site';
import { richText, stripTags } from '../text';
import type { Audit } from './audit';
import { pendingSetup, tokenSubject } from './auth';
import { find, first, insert, nextSortOrder, remove, removeTranslated, rows, save, saveTranslated, update, type Row, type Values } from './db';
import { previousPage, type Form } from './form';
import { MAIL_PASSWORD, readMailForm, sendMail } from './mail';
import { deleteFile, storeFile, storedName } from './media';
import { hashPassword } from './passwords';
import { CONTENT, type ContentTable } from './queries';
import { SETTINGS, cleanSetting } from './settings';
import { slugify, translate } from './translate';
import { hashBackupCodes, newSetup, verifyCode } from './two-factor';
import { isEmail, isOptionalUrl, isText } from './validate';

export type Context = { request: Request; admin: Row; ajax: boolean; form: Form; id: number; audit: Audit };
type Action = { takesId: boolean; run(context: Context): Promise<Response> };

const t = translator('ar');

const json = (success: boolean, message?: string) => Response.json(message ? { success, message } : { success });

function failed({ request, ajax, form }: Context, list: string, message = t('error_saving')): Response {
  return ajax ? json(false, message) : redirectWithFlash(previousPage(request, list), { error: message, old: form.typed() });
}

function saved({ ajax }: Context, list: string, message: string): Response {
  return ajax ? json(true) : redirectWithFlash(list, { success: t(message) });
}

/** Runs a save and turns anything unexpected, such as a repeated name, into the usual message. */
async function attempt(context: Context, list: string, message: string, work: () => Promise<unknown>): Promise<Response> {
  try {
    await work();
  } catch (error) {
    console.error('Not saved', error);
    return failed(context, list);
  }
  return saved(context, list, message);
}

/** The record being edited: 0 for a new one, null when it no longer exists. */
async function editedId(form: Form, table: string): Promise<number | null> {
  const value = form.text('id');
  if (value === '') return 0;
  return /^\d{1,10}$/.test(value) && (await find(table, Number(value))) ? Number(value) : null;
}

/** Undefined when no picture was chosen, null when it was refused. */
async function uploaded(form: Form, folder: string): Promise<string | null | undefined> {
  const file = form.file('image');
  if (!file) return undefined;
  const stored = await storeFile(file, folder);
  return stored && storedName(stored);
}

/** The original lost a second item with the same title without saying so; here it gets a numbered address. */
async function freeSlug(table: ContentTable, slug: string, id: number): Promise<string> {
  const others = await rows(`SELECT slug FROM ${table} WHERE id <> ? AND (slug = ? OR slug LIKE ?)`, [id, slug, `${slug.replace(/[\\%_]/g, '\\$&')}-%`]);
  const taken = new Set(others.map((row) => String(row.slug)));
  let free = slug;
  for (let number = 2; taken.has(free); number++) free = `${slug}-${number}`;
  return free;
}

type Content = {
  table: ContentTable;
  subject: string;
  savedMessage: string;
  /** Checked fields ready to store, or null when something is wrong. */
  read(form: Form): Promise<{ values: Values; arabic: Values } | null>;
  /** The field whose English text becomes the address. */
  slugFrom?: string;
  ordered?: boolean;
  logged: string[];
  after?(id: number, form: Form): Promise<Record<string, unknown>>;
};

/** News, projects, events, team and sliders: one record, an Arabic text and its automatic English version. */
function saveContent(content: Content): Action {
  const { table, subject, slugFrom } = content;
  const { translations, key } = CONTENT[table];
  const list = `/admin/${table}`;
  return {
    takesId: false,
    async run(context) {
      const { form, audit } = context;
      const [id, read] = await Promise.all([editedId(form, table), content.read(form)]);
      if (id === null || !read) return failed(context, list);
      const values = { ...read.values };

      const image = await uploaded(form, table);
      if (image === null) return failed(context, list, t('upload_failed'));
      if (image !== undefined) values.image = image;
      else if (!id) values.image = ''; // allowed, as in the original: the site then shows its stand-in picture

      return attempt(context, list, content.savedMessage, async () => {
        const fields = Object.entries(read.arabic);
        const english = Object.fromEntries(await Promise.all(fields.map(async ([name, text]) => [name, await translate(stripTags(String(text)))])));
        if (slugFrom) values.slug = await freeSlug(table, slugify(english[slugFrom]), id);
        if (content.ordered && !id) values.sort_order = await nextSortOrder(table);
        const savedId = await saveTranslated(table, translations, key, id, values, { ar: read.arabic, en: english });
        const extra = await content.after?.(savedId, form);
        await audit(`${subject}_${id ? 'update' : 'create'}`, subject, savedId, { ...Object.fromEntries(content.logged.map((name) => [name, values[name]])), ...extra });
      });
    },
  };
}

function deleteContent(table: ContentTable, subject: string, message: string): Action {
  const { translations, key } = CONTENT[table];
  return {
    takesId: true,
    async run({ id, audit }) {
      await audit(`${subject}_delete`, subject, id);
      if (table === 'projects') await rows('DELETE FROM project_sponsors WHERE project_id = ?', [id]);
      await removeTranslated(table, translations, key, id);
      return redirectWithFlash(`/admin/${table}`, { success: t(message) });
    },
  };
}

const richField = (form: Form, name: string) => richText(form.text(name)).__html;

async function chosenCity(form: Form): Promise<string | null> {
  const city = /^\d{1,10}$/.test(form.text('location')) ? await first('SELECT name FROM cities WHERE id = ? AND is_active = 1', [Number(form.text('location'))]) : null;
  return city?.name ?? null;
}

const news = saveContent({
  table: 'news',
  subject: 'news',
  savedMessage: 'news_updated',
  slugFrom: 'title',
  logged: ['slug', 'status'],
  async read(form) {
    const title = form.text('title_ar');
    const content = richField(form, 'content_ar');
    const status = form.text('status');
    const valid = isText(title, 3, 180) && isText(content, 10) && ['published', 'draft'].includes(status);
    return valid ? { values: { status }, arabic: { title, content } } : null;
  },
});

const projects = saveContent({
  table: 'projects',
  subject: 'project',
  savedMessage: 'project_saved',
  slugFrom: 'title',
  logged: ['slug', 'status'],
  async read(form) {
    const title = form.text('title_ar');
    const description = richField(form, 'description_ar');
    const [status, category, startDate, city] = [form.text('status'), form.text('category'), form.text('start_date'), await chosenCity(form)];
    const valid =
      isText(title, 3, 180) &&
      isText(description, 10) &&
      ['ongoing', 'completed'].includes(status) &&
      isText(category, 2, 120) &&
      /^(\d{4}-\d{2}-\d{2})?$/.test(startDate) &&
      city !== null;
    return valid
      ? { values: { status, category, location: city, start_date: startDate || null, allow_enrollment: form.text('allow_enrollment') ? 1 : 0 }, arabic: { title, description } }
      : null;
  },
  async after(id, form) {
    const chosen = [
      ...new Set(
        form
          .all('sponsor_ids[]')
          .map(Number)
          .filter((value) => Number.isSafeInteger(value) && value > 0),
      ),
    ];
    const sponsors = chosen.length ? (await rows('SELECT id FROM sponsors WHERE id = ANY(?)', [chosen])).map((row) => Number(row.id)) : [];
    await rows('DELETE FROM project_sponsors WHERE project_id = ?', [id]);
    if (sponsors.length) await rows('INSERT INTO project_sponsors (project_id, sponsor_id, created_at) SELECT ?, unnest(?::bigint[]), ?', [id, sponsors, sqlNow()]);
    return { sponsor_ids: sponsors };
  },
});

const events = saveContent({
  table: 'events',
  subject: 'event',
  savedMessage: 'event_saved',
  slugFrom: 'title',
  logged: ['slug', 'event_date'],
  async read(form) {
    const title = form.text('name_ar');
    const details = richField(form, 'details_ar');
    const [date, city] = [form.text('event_date'), await chosenCity(form)];
    const valid = isText(title, 3, 180) && isText(details, 10) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date) && city !== null;
    return valid ? { values: { event_date: `${date.replace('T', ' ')}:00`, location: city }, arabic: { title, details } } : null;
  },
});

const team = saveContent({
  table: 'team',
  subject: 'team',
  savedMessage: 'member_saved',
  ordered: true,
  logged: ['sort_order'],
  async read(form) {
    const name = form.text('name_ar');
    const position = form.text('position_ar');
    const links = Object.fromEntries(['facebook', 'twitter', 'linkedin', 'instagram'].map((site) => [site, form.text(site)]));
    const valid = isText(name, 3, 180) && isText(position, 2, 180) && Object.values(links).every(isOptionalUrl);
    return valid ? { values: links, arabic: { name, position } } : null;
  },
});

const sliders = saveContent({
  table: 'sliders',
  subject: 'slider',
  savedMessage: 'slider_saved',
  ordered: true,
  logged: ['sort_order', 'link'],
  async read(form) {
    const title = form.text('title_ar');
    const subtitle = form.text('subtitle_ar');
    const link = form.text('link');
    const [x, y] = ['image_focus_x', 'image_focus_y'].map((name) => Number(form.text(name) || 50));
    const valid = isText(title, 3, 180) && isText(subtitle, 0, 255) && isOptionalUrl(link) && [x, y].every((value) => value >= 0 && value <= 100);
    return valid ? { values: { link, image_focus_x: Math.round(x), image_focus_y: Math.round(y) }, arabic: { title, subtitle } } : null;
  },
});

function reorder(table: 'team' | 'sliders', subject: string): Action {
  return {
    takesId: false,
    async run({ form, audit }) {
      const ids = form.all('ids[]').map(Number);
      const existing = (await rows(`SELECT id FROM ${table}`)).map((row) => Number(row.id));
      const complete = ids.length > 0 && ids.length === existing.length && new Set(ids).size === ids.length && existing.every((id) => ids.includes(id));
      if (!complete) return json(false, t('invalid_input'));
      for (const [index, id] of ids.entries()) await update(table, id, { sort_order: index + 1, updated_at: sqlNow() });
      await audit(`${subject}_reorder`, subject, 0, { ids });
      return json(true);
    },
  };
}

const saveCity: Action = {
  takesId: false,
  async run(context) {
    const { form, audit } = context;
    const id = await editedId(form, 'cities');
    const name = form.text('name');
    const repeated = await first('SELECT id FROM cities WHERE name = ? AND id <> ?', [name, id ?? 0]);
    if (id === null || !isText(name, 2, 120) || repeated) return failed(context, '/admin/cities');
    const values: Values = { name, is_active: form.text('is_active') ? 1 : 0 };
    return attempt(context, '/admin/cities', 'city_saved', async () => {
      if (!id) values.sort_order = await nextSortOrder('cities');
      await audit(`city_${id ? 'update' : 'create'}`, 'city', await save('cities', id, values), values);
    });
  },
};

const deleteCity: Action = {
  takesId: true,
  async run({ id, audit }) {
    const city = await find('cities', id);
    if (city) {
      await audit('city_delete', 'city', id, { name: city.name });
      await remove('cities', id);
    }
    return redirectWithFlash('/admin/cities', { success: t('city_deleted') });
  },
};

const saveSponsor: Action = {
  takesId: false,
  async run(context) {
    const { form, audit } = context;
    const id = await editedId(form, 'sponsors');
    const values: Values = { name: form.text('name'), logo_path: form.text('logo_path'), website_url: form.text('website_url'), is_active: form.text('is_active') ? 1 : 0 };
    const valid = isText(form.text('name'), 2, 180) && isText(form.text('logo_path'), 1, 255) && isOptionalUrl(form.text('website_url'));
    if (id === null || !valid) return failed(context, '/admin/sponsors');
    return attempt(context, '/admin/sponsors', 'sponsor_saved', async () => {
      if (!id) values.sort_order = await nextSortOrder('sponsors');
      await audit(`sponsor_${id ? 'update' : 'create'}`, 'sponsor', await save('sponsors', id, values), values);
    });
  },
};

const deleteSponsor: Action = {
  takesId: true,
  async run({ id, audit }) {
    const sponsor = await find('sponsors', id);
    // Only the sponsor's own logo: one picked from the media library may be in use elsewhere.
    if (sponsor && String(sponsor.logo_path).startsWith('uploads/sponsors/')) await deleteFile(sponsor.logo_path);
    await audit('sponsor_delete', 'sponsor', id);
    await remove('sponsors', id);
    return redirectWithFlash('/admin/sponsors', { success: t('sponsor_deleted') });
  },
};

/** Name and address of an account, or null when they are not valid or already taken. */
async function readAccount(form: Form, id: number): Promise<Values | null> {
  const [username, email, displayName] = [form.text('username'), form.text('email'), form.text('display_name')];
  if (!isText(username, 3, 60) || !isEmail(email) || !isText(displayName, 0, 120)) return null;
  if (await first('SELECT id FROM users WHERE (username = ? OR email = ?) AND id <> ?', [username, email, id])) return null;
  return { display_name: displayName || username, username, email };
}

/** A new password signs out every other session of the account; the person changing their own stays signed in. */
async function keepSignedIn(response: Response, admin: Row, changedId: number): Promise<Response> {
  if (changedId !== admin.id) return response;
  const token = await signToken('session', tokenSubject((await find('users', admin.id))!), SESSION_SECONDS);
  response.headers.append('Set-Cookie', sessionCookie(SESSION_COOKIE, token, SESSION_SECONDS));
  return response;
}

const sessionCookie = (name: string, value: string, seconds: number) =>
  `${name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;

const saveAdmin: Action = {
  takesId: false,
  async run(context) {
    const { form, audit, admin } = context;
    const id = await editedId(form, 'users');
    if (id === null || (id && (await find('users', id))?.role !== 'admin')) return failed(context, '/admin/admins', t('admin_not_found'));
    const account = await readAccount(form, id);
    const password = form.raw('password');
    if (!account || (password === '' ? !id : !isText(password, 8, 255))) return failed(context, '/admin/admins');
    const response = await attempt(context, '/admin/admins', 'admin_saved', async () => {
      const values: Values = { ...account, role: 'admin' };
      if (password) values.password = await hashPassword(password);
      await audit(`admin_${id ? 'update' : 'create'}`, 'admin', await save('users', id, values), { username: account.username, email: account.email });
    });
    return password ? keepSignedIn(response, admin, id) : response;
  },
};

const deleteAdmin: Action = {
  takesId: true,
  async run({ id, admin, audit }) {
    const refused = (message: string) => redirectWithFlash('/admin/admins', { error: t(message) });
    if (id === admin.id) return refused('cannot_delete_self');
    const other = await find('users', id);
    if (other?.role !== 'admin') return refused('admin_not_found');
    await remove('users', id);
    await audit('admin_delete', 'admin', id, { username: other.username, email: other.email });
    return redirectWithFlash('/admin/admins', { success: t('admin_deleted') });
  },
};

const saveProfile: Action = {
  takesId: false,
  async run(context) {
    const { form, admin, audit } = context;
    const page = '/admin/profile';
    const account = await readAccount(form, admin.id);
    const [password, confirmation] = [form.raw('new_password'), form.raw('new_password_confirm')];
    const changesPassword = password !== '' || confirmation !== '';
    if (!account || (changesPassword && (!isText(password, 8, 255) || password !== confirmation))) return failed(context, page, t('invalid_input'));

    const values: Values = { ...account, updated_at: sqlNow() };
    if (changesPassword) values.password = await hashPassword(password);
    const avatar = form.file('avatar');
    if (avatar) {
      if (!avatar.type.startsWith('image/') || avatar.size > 2 * 1024 * 1024) return failed(context, page, t('invalid_input'));
      const stored = await storeFile(avatar, 'admins');
      if (!stored) return failed(context, page, t('upload_failed'));
      values.avatar_path = stored.file_path;
    }
    await update('users', admin.id, values);
    if (avatar && admin.avatar_path) await deleteFile(admin.avatar_path);
    await audit('profile_update', 'admin', admin.id, { ...account, password_changed: changesPassword });
    const response = redirectWithFlash(page, { success: t(changesPassword ? 'password_changed' : 'profile_updated') });
    return changesPassword ? keepSignedIn(response, admin, admin.id) : response;
  },
};

const SECURITY = '/admin/security';

const generateTwoFactor: Action = {
  takesId: false,
  async run({ admin }) {
    const response = redirectWithFlash(SECURITY, { success: t('two_factor_secret_generated') });
    const token = await signToken('setup', JSON.stringify({ admin: admin.id, ...newSetup() }), SETUP_SECONDS);
    response.headers.append('Set-Cookie', sessionCookie(SETUP_COOKIE, token, SETUP_SECONDS));
    return response;
  },
};

const enableTwoFactor: Action = {
  takesId: false,
  async run({ admin, form, audit }) {
    const setup = await pendingSetup(admin);
    if (!setup) return redirectWithFlash(SECURITY, { error: t('two_factor_setup_missing') });
    if (!verifyCode(setup.secret, form.text('code'))) return redirectWithFlash(SECURITY, { error: t('two_factor_invalid_code') });
    await update('users', admin.id, {
      two_factor_enabled: 1,
      two_factor_secret: setup.secret,
      two_factor_confirmed_at: sqlNow(),
      backup_codes: await hashBackupCodes(setup.backupCodes),
    });
    await audit('two_factor_enabled', 'admin', admin.id);
    const response = redirectWithFlash(SECURITY, { success: t('two_factor_enabled') });
    response.headers.append('Set-Cookie', sessionCookie(SETUP_COOKIE, '', 0));
    return response;
  },
};

const disableTwoFactor: Action = {
  takesId: false,
  async run({ admin, audit }) {
    await update('users', admin.id, { two_factor_enabled: 0, two_factor_secret: null, two_factor_confirmed_at: null, backup_codes: null });
    await audit('two_factor_disabled', 'admin', admin.id);
    return redirectWithFlash(SECURITY, { success: t('two_factor_disabled') });
  },
};

const uploadMedia: Action = {
  takesId: false,
  async run({ form, audit }) {
    const file = form.file('file');
    const stored = file && (await storeFile(file, 'media'));
    if (!stored) return json(false, t('media_upload_failed'));
    try {
      const id = await insert('media', { ...stored });
      await audit('media_upload', 'media', id, { file_name: stored.file_name, file_path: stored.file_path });
      return Response.json({ success: true, id, file_name: stored.file_name, location: /^https:/.test(stored.file_path) ? stored.file_path : `/${stored.file_path}` });
    } catch (error) {
      console.error('Upload not recorded', error);
      await deleteFile(stored.file_path);
      return json(false, t('media_upload_failed'));
    }
  },
};

const deleteMedia: Action = {
  takesId: true,
  async run({ id, audit }) {
    const item = await find('media', id);
    if (!item) return json(false, t('media_not_found'));
    await remove('media', id);
    await deleteFile(item.file_path);
    await audit('media_delete', 'media', id, { file_path: item.file_path });
    return json(true);
  },
};

const saveSettings: Action = {
  takesId: false,
  async run(context) {
    const { form, audit } = context;
    const site = await getSite();
    const changes: { group: string; key: string; value: string }[] = [];
    const typed: Record<string, string> = {};
    const names = new Set(Object.keys(form.typed()));
    let valid = names.has('settings[general][website_title]');
    for (const [group, checks] of Object.entries(SETTINGS)) {
      for (const [key, check] of Object.entries(checks)) {
        const name = `settings[${group}][${key}]`;
        if (!names.has(name)) continue;
        const value = form.text(name).replace(/\r\n/g, '\n');
        valid &&= check(value);
        if (value !== site.group(group)[key]) typed[name] = value;
        changes.push({ group, key, value: cleanSetting(key, value) });
      }
    }
    if (!valid) return redirectWithFlash('/admin/settings', { error: t('invalid_input'), old: typed });
    if (names.has('settings[mail][mail_host]')) {
      const mail = await readMailForm(form, site);
      if (mail.error) return redirectWithFlash('/admin/settings', { error: mail.error, old: typed });
      if (mail.password !== undefined) changes.push({ group: 'mail', key: MAIL_PASSWORD, value: mail.password });
    }

    const now = sqlNow();
    await rows(
      `INSERT INTO settings ("key", "value", "group", created_at, updated_at) VALUES ${changes.map(() => '(?, ?, ?, ?, ?)').join(', ')}
       ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value", "group" = EXCLUDED."group", updated_at = EXCLUDED.updated_at`,
      changes.flatMap(({ group, key, value }) => [key, value, group, now, now]),
    );
    await audit('settings_save', 'settings', null, { groups: [...new Set(changes.map(({ group }) => group))] });
    return saved(context, '/admin/settings', 'settings_updated');
  },
};

/** Sends a message to the signed-in administrator with the saved mail settings. */
const testMail: Action = {
  takesId: false,
  async run({ admin, audit }) {
    const problem = await sendMail(await getSite(), admin.email, t('mail_test_subject'), t('mail_test_body'));
    await audit('settings_mail_test', 'settings', null, { result: problem ?? 'sent' });
    return redirectWithFlash('/admin/settings', problem ? { error: t(problem) } : { success: `${t('mail_test_sent')} ${admin.email}` });
  },
};

function deleteMessage(table: string, subject: string, message: string): Action {
  return {
    takesId: true,
    async run({ id, audit }) {
      await audit(`${subject}_delete`, subject, id);
      await remove(table, id);
      return redirectWithFlash('/admin/messages', { success: t(message) });
    },
  };
}

function deleteRegistration(section: 'projects' | 'events', name: 'project' | 'event'): Action {
  return {
    takesId: true,
    async run({ id, audit }) {
      const registration = await find(`${name}_registrations`, id);
      if (!registration) return redirectWithFlash(`/admin/${section}`, { error: t('registration_not_found') });
      const parent = registration[`${name}_id`];
      await remove(`${name}_registrations`, id);
      await audit(`${name}_registration_delete`, `${name}_registration`, id, { [`${name}_id`]: parent });
      return redirectWithFlash(`/admin/${section}/registrations/${parent}`, { success: t('registration_deleted') });
    },
  };
}

/** Keyed by the original address of each form, without /admin and the record number. */
export const actions: Record<string, Action> = {
  'news/save': news,
  'news/delete': deleteContent('news', 'news', 'news_deleted'),
  'projects/save': projects,
  'projects/delete': deleteContent('projects', 'project', 'project_deleted'),
  'projects/registrations/delete': deleteRegistration('projects', 'project'),
  'events/save': events,
  'events/delete': deleteContent('events', 'event', 'event_deleted'),
  'events/registrations/delete': deleteRegistration('events', 'event'),
  'team/save': team,
  'team/reorder': reorder('team', 'team'),
  'team/delete': deleteContent('team', 'team', 'member_deleted'),
  'sliders/save': sliders,
  'sliders/reorder': reorder('sliders', 'slider'),
  'sliders/delete': deleteContent('sliders', 'slider', 'slider_deleted'),
  'sponsors/save': saveSponsor,
  'sponsors/delete': deleteSponsor,
  'cities/save': saveCity,
  'cities/delete': deleteCity,
  'admins/save': saveAdmin,
  'admins/delete': deleteAdmin,
  'messages/delete-contact': deleteMessage('contact_messages', 'contact_message', 'message_deleted'),
  'messages/delete-join': deleteMessage('join_applications', 'join_application', 'application_deleted'),
  'media/upload': uploadMedia,
  'media/delete': deleteMedia,
  'settings/save': saveSettings,
  'settings/test-mail': testMail,
  profile: saveProfile,
  'security/generate': generateTwoFactor,
  'security/enable': enableTwoFactor,
  'security/disable': disableTwoFactor,
};
