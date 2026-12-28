import type { NextRequest } from 'next/server';
import { getPool } from './db';
import { redirectWithFlash } from './flash';
import { getLocale, translator, type Translate } from './i18n';
import { activeCityName } from './public-data';
import { clientIp, isSameOrigin, sqlNow, tooManyAttempts } from './request';

type Rule = { required?: boolean; min?: number; max: number; email?: boolean };
type Submission = {
  fields: Record<string, Rule>;
  /** Hidden field that only bots fill in. */
  trap: string;
  bucket: string;
  limit: number;
  windowSeconds: number;
};

const EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;

function isValid(value: string, rule: Rule): boolean {
  if (value.trim() === '') return !rule.required;
  const length = [...value].length;
  return length >= (rule.min ?? 0) && length <= rule.max && (!rule.email || EMAIL.test(value));
}

async function readSubmission(request: NextRequest, { fields, trap, bucket, limit, windowSeconds }: Submission) {
  const form = await request.formData();
  const read = (name: string) => String(form.get(name) ?? '');
  const values = Object.fromEntries(Object.keys(fields).map((name) => [name, read(name)]));
  const ok =
    read(trap).trim() === '' &&
    !tooManyAttempts(`${clientIp(request.headers)}|${bucket}`, limit, windowSeconds) &&
    Object.entries(fields).every(([name, rule]) => isValid(values[name], rule));
  return { values, ok };
}

async function insert(table: string, row: Record<string, string | number | null>) {
  const pool = getPool();
  if (!pool) throw new Error('Database is not configured');
  const columns = Object.keys(row);
  await pool.execute(
    `INSERT INTO ${table} (${columns.map((column) => `\`${column}\``).join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    Object.values(row),
  );
}

const forbidden = () => new Response('Forbidden', { status: 403 });
const trimmed = (values: Record<string, string>) => Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));

export async function submitContact(request: NextRequest): Promise<Response> {
  if (!isSameOrigin(request)) return forbidden();
  const t = translator(await getLocale());
  const { values, ok } = await readSubmission(request, {
    fields: {
      name: { required: true, min: 2, max: 150 },
      email: { required: true, max: 255, email: true },
      subject: { required: true, min: 3, max: 180 },
      message: { required: true, min: 10, max: 4000 },
    },
    trap: 'company', bucket: 'contact', limit: 5, windowSeconds: 1800,
  });
  if (!ok) return redirectWithFlash('/contact', { error: t('error_saving'), old: values });
  await insert('contact_messages', { ...trimmed(values), created_at: sqlNow() });
  return redirectWithFlash('/contact', { success: t('success_message') });
}

export async function submitJoin(request: NextRequest): Promise<Response> {
  if (!isSameOrigin(request)) return forbidden();
  const t = translator(await getLocale());
  const { values, ok } = await readSubmission(request, {
    fields: {
      name: { required: true, min: 2, max: 150 },
      email: { required: true, max: 255, email: true },
      phone: { max: 50 },
      bio: { required: true, min: 20, max: 4000 },
    },
    trap: 'website', bucket: 'join', limit: 3, windowSeconds: 1800,
  });
  if (!ok) return redirectWithFlash('/join', { error: t('error_saving'), old: values });
  await insert('join_applications', { ...trimmed(values), created_at: sqlNow() });
  return redirectWithFlash('/join', { success: t('success_application') });
}

type Enrollment = {
  request: NextRequest;
  t: Translate;
  bucket: string;
  reason: Rule;
  save(row: Record<string, string | number | null>, reason: string): Promise<void>;
};

/** Shared by projects and events. */
export async function enroll({ request, t, bucket, reason, save }: Enrollment): Promise<{ success: boolean; message: string; old: Record<string, string> }> {
  const { values, ok } = await readSubmission(request, {
    fields: {
      name: { required: true, min: 2, max: 150 },
      email: { required: true, max: 255, email: true },
      phone: { max: 50 },
      city: { max: 20 },
      reason,
    },
    trap: 'website', bucket, limit: 3, windowSeconds: 3600,
  });
  const failed = { success: false, message: t('enrollment_failed'), old: values };
  if (!ok || !/^\d*$/.test(values.city)) return failed;
  const cityId = Number(values.city || 0);
  const city = cityId > 0 ? await activeCityName(cityId) : '';
  if (city === null) return failed;
  await save(
    {
      name: values.name, email: values.email, phone: values.phone, city,
      ip_address: clientIp(request.headers),
      user_agent: (request.headers.get('user-agent') ?? '').slice(0, 255),
      created_at: sqlNow(),
    },
    values.reason,
  );
  return { success: true, message: t('enrollment_success'), old: {} };
}

export { forbidden, insert };
