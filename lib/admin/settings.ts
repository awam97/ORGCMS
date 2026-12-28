import { decodeHTML } from 'entities';
import { stripTags } from '../text';
import { isEmail, isOptionalInteger, isOptionalUrl, isText } from './validate';

type Check = (value: string) => boolean;

const upTo =
  (max: number): Check =>
  (value) =>
    isText(value, 0, max);
const oneOf =
  (...allowed: string[]): Check =>
  (value) =>
    value === '' || allowed.includes(value);
const color: Check = (value) => value === '' || /^#[0-9A-Fa-f]{6}$/.test(value);
const count: Check = (value) => isOptionalInteger(value, 0);
const limit: Check = (value) => isOptionalInteger(value, 1, 12);
const onOff = oneOf('0', '1');
const HOME_SECTIONS = 'cta,hero,news,projects,statistics,vision';

/** Every setting the panel may save, with its rule. */
export const SETTINGS: Record<string, Record<string, Check>> = {
  general: {
    website_title: (value) => isText(value, 3, 120),
    website_title_en: upTo(120),
    tagline: upTo(255),
    copyright_text: upTo(255),
    font_family: oneOf(
      'Poppins',
      'IBM Plex Sans Arabic',
      'Roboto',
      'Open Sans',
      'Montserrat',
      'Inter',
      'Lato',
      'Oswald',
      'Playfair Display',
      'Noto Sans Arabic',
      'Cairo',
      'Tajawal',
    ),
    primary_color: color,
    secondary_color: color,
    logo_path: upTo(255),
    white_logo_path: upTo(255),
    favicon_path: upTo(255),
    landing_hero_bg_image: upTo(255),
    about_story_image: upTo(255),
  },
  contact: {
    phone: upTo(50),
    email: (value) => value === '' || isEmail(value, 255),
    address: upTo(255),
    opening_hours: upTo(255),
    facebook: isOptionalUrl,
    twitter: isOptionalUrl,
    instagram: isOptionalUrl,
    linkedin: isOptionalUrl,
  },
  content: { about_story_ar: upTo(2000), about_story_en: upTo(2000), about_years: count, core_values: upTo(2000), vision: upTo(2000), mission: upTo(2000), goals: upTo(2000), homepage_cta_title: upTo(255), homepage_cta_description: upTo(1000) },
  counters: { active_projects: count, beneficiaries: count, partners: count, cities_reached: count },
  features: {
    show_vision: onOff,
    show_projects: onOff,
    show_statistics: onOff,
    show_news: onOff,
    show_sponsors: onOff,
    show_cta: onOff,
    show_events: onOff,
    show_team: onOff,
    show_newsletter: onOff,
    show_contact: onOff,
    show_about: onOff,
    show_join: onOff,
    hide_empty_sections: onOff,
    hero_style: oneOf('slider', 'static'),
    projects_layout: oneOf('grid', 'list'),
    news_layout: oneOf('grid', 'list'),
    projects_limit: limit,
    news_limit: limit,
    homepage_order: (value) => value === '' || value.split(',').sort().join(',') === HOME_SECTIONS,
  },
  mail: {
    mail_host: (value) => value === '' || (value.length <= 255 && /^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?$/.test(value)),
    mail_port: (value) => isOptionalInteger(value, 1, 65535),
    mail_user: (value) => value === '' || (isText(value, 1, 255) && !/[\s<>]/.test(value)),
    mail_from: (value) => value === '' || isEmail(value, 255),
  },
  seo: { meta_description: upTo(255), meta_keywords: upTo(255) },
};

const IMAGES = ['landing_hero_bg_image', 'logo_path', 'white_logo_path', 'favicon_path'];
const LINKS = ['facebook', 'twitter', 'instagram', 'linkedin'];

/** Settings are plain text, and picture addresses may be pasted as they appear in a style sheet. */
export function cleanSetting(key: string, value: string): string {
  if (LINKS.includes(key)) return value.trim();
  const text = stripTags(value).trim();
  if (!IMAGES.includes(key)) return text;
  return decodeHTML(text)
    .replaceAll('\\/', '/')
    .trim()
    .replace(/^url\((.*)\)$/i, '$1')
    .replace(/^[\s"']+|[\s"']+$/g, '');
}
