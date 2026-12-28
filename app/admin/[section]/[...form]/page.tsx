import { notFound } from 'next/navigation';
import AdminForm from '@/components/admin/forms/AdminForm';
import CityForm from '@/components/admin/forms/CityForm';
import EventForm from '@/components/admin/forms/EventForm';
import NewsForm from '@/components/admin/forms/NewsForm';
import ProjectForm from '@/components/admin/forms/ProjectForm';
import SliderForm from '@/components/admin/forms/SliderForm';
import SponsorForm from '@/components/admin/forms/SponsorForm';
import TeamForm from '@/components/admin/forms/TeamForm';
import type { FormProps } from '@/components/admin/forms/types';
import Panel from '@/components/admin/Panel';
import { t } from '@/components/admin/parts';
import { requireAdmin } from '@/lib/admin/auth';
import { find, rows, translations, type Row } from '@/lib/admin/db';
import { CONTENT, activeCities, type ContentTable } from '@/lib/admin/queries';
import { redirectNotFound, type Missing } from '@/lib/admin/redirect';
import { readFlash } from '@/lib/flash';

type Section = { form: (props: FormProps) => React.JSX.Element; table?: string; addTitle?: string; editTitle?: string; missing: Missing };

const SECTIONS: Record<string, Section> = {
  news: { form: NewsForm, missing: 'news' },
  projects: { form: ProjectForm, missing: 'project' },
  events: { form: EventForm, missing: 'event' },
  sliders: { form: SliderForm, missing: 'slider' },
  team: { form: TeamForm, missing: 'member' },
  sponsors: { form: SponsorForm, missing: 'sponsor' },
  cities: { form: CityForm, addTitle: 'add_city', missing: 'city_not_found' },
  admins: { form: AdminForm, table: 'users', addTitle: 'add_admin', editTitle: 'edit_admin', missing: 'admin_not_found' },
};

type Props = {
  params: Promise<{ section: string; form: string[] }>;
  searchParams: Promise<{ ajax?: string }>;
};

/** Add and edit forms: /admin/news/new, /admin/news/edit/5. With ?ajax=1 only the form is sent, for the shared window. */
export default async function FormPage({ params, searchParams }: Props) {
  await requireAdmin();
  const [{ section: name, form }, { ajax }] = await Promise.all([params, searchParams]);
  const section = Object.hasOwn(SECTIONS, name) ? SECTIONS[name] : undefined;
  const [action, id, extra] = form;
  const isNew = action === 'new' && id === undefined;
  if (!section || extra !== undefined || !(isNew || (action === 'edit' && /^\d{1,10}$/.test(id ?? '')))) notFound();

  const record = isNew ? null : await find(section.table ?? name, Number(id));
  if (!isNew && (!record || (name === 'admins' && record.role !== 'admin'))) return redirectNotFound(name, section.missing);

  const content = Object.hasOwn(CONTENT, name) ? CONTENT[name as ContentTable] : null;
  const hasCity = name === 'projects' || name === 'events';
  const [flash, texts, cities, sponsors, selected] = await Promise.all([
    readFlash(),
    record && content ? translations(content.translations, content.key, record.id) : null,
    hasCity ? activeCities() : [],
    name === 'projects' ? rows('SELECT * FROM sponsors ORDER BY sort_order, id') : [],
    name === 'projects' && record ? rows('SELECT sponsor_id FROM project_sponsors WHERE project_id = ?', [record.id]) : ([] as Row[]),
  ]);
  const title = isNew ? t(section.addTitle ?? 'add_new') : t(section.editTitle ?? 'edit');
  const body = (
    <section.form
      record={record ?? {}}
      ar={texts?.ar ?? {}}
      isNew={isNew}
      ajax={ajax === '1'}
      title={title}
      old={flash.old ?? {}}
      cities={cities}
      sponsors={sponsors}
      selectedSponsorIds={selected.map((row) => Number(row.sponsor_id))}
    />
  );
  return ajax === '1' ? (
    <body>
      <div id="ajaxForm">{body}</div>
    </body>
  ) : (
    <Panel title={title}>{body}</Panel>
  );
}
