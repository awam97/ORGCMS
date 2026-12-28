import { Fragment } from 'react';
import { DEFAULT_LOGO, DEFAULT_PRIMARY_COLOR, DEFAULT_SECONDARY_COLOR, DEFAULT_WHITE_LOGO, defaultCopyright, withName, type Site } from '@/lib/site';
import { translator } from '@/lib/i18n';
import { url } from '@/lib/text';
import { t } from './parts';

const FONTS = ['Poppins', 'IBM Plex Sans Arabic', 'Roboto', 'Open Sans', 'Montserrat', 'Inter', 'Lato', 'Oswald', 'Playfair Display', 'Noto Sans Arabic', 'Cairo', 'Tajawal'];

const SECTIONS: Record<string, string> = {
  hero: 'القسم الرئيسي',
  vision: 'الرؤية والرسالة والأهداف',
  projects: 'المشاريع المميزة',
  statistics: 'الإحصائيات',
  news: 'آخر الأخبار',
  cta: 'الدعوة إلى الإجراء',
};

const FEATURES = {
  show_vision: 'الرؤية والرسالة والأهداف',
  show_projects: 'المشاريع المميزة',
  show_statistics: 'الإحصائيات',
  show_news: 'آخر الأخبار',
  show_sponsors: 'الشركاء والداعمون',
  show_cta: 'الدعوة إلى الإجراء',
  show_events: 'الأحداث والفعاليات',
  show_team: 'فريق العمل',
  show_newsletter: 'النشرة البريدية',
  show_contact: 'صفحة التواصل',
  show_about: 'صفحة التعريف',
  show_join: 'صفحة الانضمام',
};

const shown = (path: string) => (path.trim() === '' ? { display: 'none' } : undefined);

/** `old` holds the values typed before a failed save. */
export default function SettingsTabs({ settings, old = {} }: { settings: Site; old?: Record<string, string> }) {
  const value = (group: string, key: string, fallback = '') => old[`settings[${group}][${key}]`] ?? settings.group(group)[key] ?? fallback;
  const fontFamily = value('general', 'font_family', 'Poppins');
  const hideEmptySections = value('features', 'hide_empty_sections', '1');
  const logoPath = value('general', 'logo_path', DEFAULT_LOGO);
  const whiteLogoPath = value('general', 'white_logo_path', DEFAULT_WHITE_LOGO);
  const faviconPath = value('general', 'favicon_path', 'favicon.ico');
  const landingHeroImage = value('general', 'landing_hero_bg_image');
  const aboutStoryImage = value('general', 'about_story_image');
  const homepageOrder = value('features', 'homepage_order', 'hero,vision,projects,statistics,news,cta');
  const projectsLayout = value('features', 'projects_layout', 'grid');
  const newsLayout = value('features', 'news_layout', 'grid');
  const heroStyle = value('features', 'hero_style', 'slider');

  return (
    <>
      <div className="tab-pane fade show active" id="general">
        <div className="card border-0 shadow-sm rounded-5 p-4 mb-4">
          <h5 className="fw-bold mb-4">{t('general_info')}</h5>
          <div className="row g-3">
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('website_title')}</label>{' '}
              <input
                type="text"
                name="settings[general][website_title]"
                className="form-control rounded-4 p-3"
                defaultValue={value('general', 'website_title', 'Organization')}
              />
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('website_title_en')}</label>{' '}
              <input type="text" name="settings[general][website_title_en]" className="form-control rounded-4 p-3" dir="ltr" maxLength={120} defaultValue={value('general', 'website_title_en')} />{' '}
              <small className="text-muted d-block mt-2">{t('website_title_en_desc')}</small>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('tagline')}</label>
              <textarea name="settings[general][tagline]" className="form-control rounded-4 p-3" rows={3} defaultValue={value('general', 'tagline')}></textarea>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">نص حقوق النشر في التذييل</label>{' '}
              <input
                type="text"
                name="settings[general][copyright_text]"
                className="form-control rounded-4 p-3"
                defaultValue={value('general', 'copyright_text', defaultCopyright(settings))}
              />{' '}
              <small className="text-muted d-block mt-2">يظهر في أسفل تذييل الموقع.</small>
            </div>
            <div className="col-12">
              <input type="hidden" name="settings[features][hide_empty_sections]" value="0" />
              <div className="form-check form-switch border rounded-4 p-3 ps-5">
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  name="settings[features][hide_empty_sections]"
                  value="1"
                  defaultChecked={hideEmptySections === '1'}
                />{' '}
                <label className="form-check-label fw-semibold">إخفاء الأقسام الفارغة تلقائياً</label>
                <div className="small text-muted mt-1">لا تعرض أقسام المشاريع والأخبار عندما لا تحتوي على محتوى.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="tab-pane fade" id="design">
        <div className="card border-0 shadow-sm rounded-5 p-4 mb-4">
          <h5 className="fw-bold mb-4">التصميم والهوية</h5>
          <p className="text-muted">إدارة الألوان والخطوط والشعارات والصور المستخدمة في هوية الموقع.</p>
          <div className="row g-3">
            <div className="col-md-12">
              <label className="form-label fw-bold small">خط الموقع</label>{' '}
              <select name="settings[general][font_family]" className="form-select rounded-4 p-3" defaultValue={fontFamily}>
                {FONTS.map((font, i1) => (
                  <Fragment key={i1}>
                    <option value={font}>{font}</option>
                  </Fragment>
                ))}
              </select>{' '}
              <small className="text-muted d-block mt-2">اختر خطاً من Google Fonts لتطبيقه على الموقع العام.</small>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">اللون الأساسي</label>
              <div className="input-group">
                <input
                  type="color"
                  name="settings[general][primary_color]"
                  className="form-control form-control-color"
                  defaultValue={value('general', 'primary_color', DEFAULT_PRIMARY_COLOR)}
                  title="Choose primary color"
                />{' '}
                <input type="text" className="form-control rounded-end-4" defaultValue={value('general', 'primary_color', DEFAULT_PRIMARY_COLOR)} readOnly />
              </div>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">اللون الثانوي</label>
              <div className="input-group">
                <input
                  type="color"
                  name="settings[general][secondary_color]"
                  className="form-control form-control-color"
                  defaultValue={value('general', 'secondary_color', DEFAULT_SECONDARY_COLOR)}
                  title="Choose secondary color"
                />{' '}
                <input type="text" className="form-control rounded-end-4" defaultValue={value('general', 'secondary_color', DEFAULT_SECONDARY_COLOR)} readOnly />
              </div>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">الشعار</label>

              <div className="input-group">
                <input
                  type="text"
                  id="logoPathInput"
                  name="settings[general][logo_path]"
                  className="form-control rounded-start-4 p-3"
                  defaultValue={logoPath}
                  placeholder="https://... or /uploads/..."
                />{' '}
                <button type="button" className="btn btn-outline-primary rounded-end-4" data-media-picker-target="logoPathInput" data-media-picker-preview="logoPathPreview">
                  <i className="bi bi-images me-2"></i>
                  {t('media_library')}
                </button>
              </div>
              <small className="text-muted d-block mt-2">Used in the website header, mobile menu and footer.</small>
              <div className="mt-3" style={shown(logoPath)}>
                <img
                  id="logoPathPreview"
                  src={url(logoPath)}
                  alt="Logo preview"
                  className="img-fluid rounded-4 border p-2"
                  style={{ maxHeight: '100px', maxWidth: '260px', objectFit: 'contain' }}
                />
              </div>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">الشعار الأبيض</label>

              <div className="input-group">
                <input
                  type="text"
                  id="whiteLogoPathInput"
                  name="settings[general][white_logo_path]"
                  className="form-control rounded-start-4 p-3"
                  defaultValue={whiteLogoPath}
                  placeholder="https://... or /uploads/..."
                />{' '}
                <button
                  type="button"
                  className="btn btn-outline-primary rounded-end-4"
                  data-media-picker-target="whiteLogoPathInput"
                  data-media-picker-preview="whiteLogoPathPreview"
                >
                  <i className="bi bi-images me-2"></i>
                  {t('media_library')}
                </button>
              </div>
              <small className="text-muted d-block mt-2">يُستخدم على الخلفيات الداكنة مثل الشريط الجانبي ولوحة التذييل.</small>
              <div className="mt-3" style={shown(whiteLogoPath)}>
                <img
                  id="whiteLogoPathPreview"
                  src={url(whiteLogoPath)}
                  alt="White logo preview"
                  className="img-fluid rounded-4 border bg-dark p-2"
                  style={{ maxHeight: '100px', maxWidth: '260px', objectFit: 'contain' }}
                />
              </div>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">أيقونة الموقع</label>

              <div className="input-group">
                <input
                  type="text"
                  id="faviconPathInput"
                  name="settings[general][favicon_path]"
                  className="form-control rounded-start-4 p-3"
                  defaultValue={faviconPath}
                  placeholder="https://... or /uploads/..."
                />{' '}
                <button type="button" className="btn btn-outline-primary rounded-end-4" data-media-picker-target="faviconPathInput" data-media-picker-preview="faviconPathPreview">
                  <i className="bi bi-images me-2"></i>
                  {t('media_library')}
                </button>
              </div>
              <small className="text-muted d-block mt-2">Used as the browser tab icon.</small>
              <div className="mt-3" style={shown(faviconPath)}>
                <img
                  id="faviconPathPreview"
                  src={url(faviconPath)}
                  alt="Favicon preview"
                  className="img-fluid rounded-4 border p-2"
                  style={{ height: '64px', width: '64px', objectFit: 'contain' }}
                />
              </div>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('landing_hero_bg_image')}</label>

              <div className="input-group">
                <input
                  type="text"
                  id="landingHeroBgImageInput"
                  name="settings[general][landing_hero_bg_image]"
                  className="form-control rounded-start-4 p-3"
                  defaultValue={landingHeroImage}
                  placeholder="https://... or /uploads/..."
                />{' '}
                <button
                  type="button"
                  className="btn btn-outline-primary rounded-end-4"
                  id="landingHeroBgImagePicker"
                  data-media-picker-target="landingHeroBgImageInput"
                  data-media-picker-preview="landingHeroBgImagePreview"
                >
                  {' '}
                  <i className="bi bi-images me-2"></i>
                  {`${t('media_library')} `}
                </button>
              </div>
              <small className="text-muted d-block mt-2">{t('landing_hero_bg_image_desc')}</small>
              <div className="mt-3" id="landingHeroBgImagePreviewWrap" style={shown(landingHeroImage)}>
                <img
                  id="landingHeroBgImagePreview"
                  src={url(landingHeroImage)}
                  alt={t('landing_hero_bg_image')}
                  className="img-fluid rounded-4 border"
                  style={{ maxHeight: '160px', objectFit: 'cover' }}
                />
              </div>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('about_story_image')}</label>

              <div className="input-group">
                <input
                  type="text"
                  id="aboutStoryImageInput"
                  name="settings[general][about_story_image]"
                  className="form-control rounded-start-4 p-3"
                  defaultValue={aboutStoryImage}
                  placeholder="https://... or /uploads/..."
                />{' '}
                <button
                  type="button"
                  className="btn btn-outline-primary rounded-end-4"
                  data-media-picker-target="aboutStoryImageInput"
                  data-media-picker-preview="aboutStoryImagePreview"
                >
                  {' '}
                  <i className="bi bi-images me-2"></i>
                  {`${t('media_library')} `}
                </button>
              </div>
              <small className="text-muted d-block mt-2">{t('about_story_image_desc')}</small>
              <div className="mt-3" id="aboutStoryImagePreviewWrap" style={shown(aboutStoryImage)}>
                <img
                  id="aboutStoryImagePreview"
                  src={url(aboutStoryImage)}
                  alt={t('about_story_image')}
                  className="img-fluid rounded-4 border"
                  style={{ maxHeight: '160px', objectFit: 'cover' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="tab-pane fade" id="contact">
        <div className="card border-0 shadow-sm rounded-5 p-4 mb-4">
          <h5 className="fw-bold mb-4">{t('contact_details')}</h5>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-bold small">{t('phone_number')}</label>{' '}
              <input type="text" name="settings[contact][phone]" className="form-control rounded-4 p-3" defaultValue={value('contact', 'phone', '+218 00 000 0000')} />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">{t('email_address')}</label>{' '}
              <input type="email" name="settings[contact][email]" className="form-control rounded-4 p-3" defaultValue={value('contact', 'email', 'info@example.org')} />
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('address')}</label>{' '}
              <input type="text" name="settings[contact][address]" className="form-control rounded-4 p-3" defaultValue={value('contact', 'address', 'Tripoli, Libya')} />
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('opening_hours')}</label>{' '}
              <input
                type="text"
                name="settings[contact][opening_hours]"
                className="form-control rounded-4 p-3"
                defaultValue={value('contact', 'opening_hours')}
                placeholder={t('opening_hours_placeholder')}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">{t('facebook_url')}</label>{' '}
              <input
                type="url"
                name="settings[contact][facebook]"
                className="form-control rounded-4 p-3"
                defaultValue={value('contact', 'facebook')}
                placeholder="https://facebook.com/..."
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">{t('twitter_url')}</label>{' '}
              <input
                type="url"
                name="settings[contact][twitter]"
                className="form-control rounded-4 p-3"
                defaultValue={value('contact', 'twitter')}
                placeholder="https://x.com/..."
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">{t('instagram_url')}</label>{' '}
              <input
                type="url"
                name="settings[contact][instagram]"
                className="form-control rounded-4 p-3"
                defaultValue={value('contact', 'instagram')}
                placeholder="https://instagram.com/..."
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">{t('linkedin_url')}</label>{' '}
              <input
                type="url"
                name="settings[contact][linkedin]"
                className="form-control rounded-4 p-3"
                defaultValue={value('contact', 'linkedin')}
                placeholder="https://linkedin.com/..."
              />
            </div>
          </div>
        </div>
      </div>
      <div className="tab-pane fade" id="content">
        <div className="card border-0 shadow-sm rounded-5 p-4 mb-4">
          <h5 className="fw-bold mb-4">{t('content_blocks')}</h5>
          <div className="alert glass-badge border-0 rounded-4 mb-4 p-3">
            <i className="bi bi-info-circle me-2"></i>
            {` ${t('content_blocks_desc')}`}
          </div>
          <div className="row g-3">
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('about_story_ar')}</label>
              <textarea name="settings[content][about_story_ar]" className="form-control rounded-4 p-3" rows={4} defaultValue={value('content', 'about_story_ar')} placeholder={withName(t('our_story_desc'), settings)}></textarea>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('about_story_en')}</label>
              <textarea name="settings[content][about_story_en]" className="form-control rounded-4 p-3" rows={4} dir="ltr" defaultValue={value('content', 'about_story_en')} placeholder={withName(translator('en')('our_story_desc'), settings, 'en')}></textarea>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('about_years')}</label>{' '}
              <input type="number" min={0} name="settings[content][about_years]" className="form-control rounded-4 p-3" defaultValue={value('content', 'about_years', '6')} />
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('core_values')}</label>
              <textarea name="settings[content][core_values]" className="form-control rounded-4 p-3" rows={4} defaultValue={value('content', 'core_values')}></textarea>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('our_vision')}</label>
              <textarea name="settings[content][vision]" className="form-control rounded-4 p-3" rows={4} defaultValue={value('content', 'vision')}></textarea>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('our_mission')}</label>
              <textarea name="settings[content][mission]" className="form-control rounded-4 p-3" rows={4} defaultValue={value('content', 'mission')}></textarea>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('our_goals')}</label>
              <textarea name="settings[content][goals]" className="form-control rounded-4 p-3" rows={4} defaultValue={value('content', 'goals')}></textarea>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('homepage_cta_title')}</label>{' '}
              <input
                type="text"
                name="settings[content][homepage_cta_title]"
                className="form-control rounded-4 p-3"
                defaultValue={value('content', 'homepage_cta_title', settings.group('general').homepage_cta_title ?? 'جاهز لإحداث أثر؟')}
              />
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('homepage_cta_description')}</label>
              <textarea
                name="settings[content][homepage_cta_description]"
                className="form-control rounded-4 p-3"
                rows={3}
                defaultValue={value('content', 'homepage_cta_description', settings.group('general').homepage_cta_description)}
              ></textarea>
            </div>
          </div>
        </div>
      </div>
      <div className="tab-pane fade" id="counters">
        <div className="card border-0 shadow-sm rounded-5 p-4 mb-4">
          <h5 className="fw-bold mb-4">{t('homepage_counters')}</h5>
          <div className="alert glass-badge border-0 rounded-4 mb-4 p-3">
            <i className="bi bi-info-circle me-2"></i>
            {` ${t('homepage_counters_desc')}`}
          </div>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-bold small">{t('active_projects')}</label>{' '}
              <input
                type="number"
                min={0}
                name="settings[counters][active_projects]"
                className="form-control rounded-4 p-3"
                defaultValue={value('counters', 'active_projects', '50')}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">{t('beneficiaries')}</label>{' '}
              <input
                type="number"
                min={0}
                name="settings[counters][beneficiaries]"
                className="form-control rounded-4 p-3"
                defaultValue={value('counters', 'beneficiaries', '10000')}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">{t('partners')}</label>{' '}
              <input type="number" min={0} name="settings[counters][partners]" className="form-control rounded-4 p-3" defaultValue={value('counters', 'partners', '100')} />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">{t('cities_reached')}</label>{' '}
              <input
                type="number"
                min={0}
                name="settings[counters][cities_reached]"
                className="form-control rounded-4 p-3"
                defaultValue={value('counters', 'cities_reached', '15')}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="tab-pane fade" id="seo">
        <div className="card border-0 shadow-sm rounded-5 p-4 mb-4">
          <h5 className="fw-bold mb-4">{t('seo_settings')}</h5>
          <div className="row g-3">
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('meta_description')}</label>
              <textarea name="settings[seo][meta_description]" className="form-control rounded-4 p-3" rows={4} defaultValue={value('seo', 'meta_description')}></textarea>
            </div>
            <div className="col-md-12">
              <label className="form-label fw-bold small">{t('meta_keywords')}</label>{' '}
              <input
                type="text"
                name="settings[seo][meta_keywords]"
                className="form-control rounded-4 p-3"
                defaultValue={value('seo', 'meta_keywords')}
                placeholder="ngo, youth, development, libya"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="tab-pane fade" id="features">
        <div className="card border-0 shadow-sm rounded-5 p-4 mb-4">
          <h5 className="fw-bold mb-4">إظهار أقسام الموقع</h5>
          <p className="text-muted">اختر الأقسام التي تظهر في الصفحة الرئيسية للموقع.</p>
          <div className="mb-4">
            <label className="form-label fw-semibold">ترتيب أقسام الصفحة الرئيسية</label>{' '}
            <input type="hidden" id="homepageOrderInput" name="settings[features][homepage_order]" value={homepageOrder} />
            <div id="homepageOrderList" className="list-group gap-2" dir="rtl">
              {homepageOrder.split(',').map((homepageSection, i2) => (
                <Fragment key={i2}>
                  <div className="list-group-item d-flex align-items-center justify-content-between rounded-4 border homepage-order-item" draggable data-section={homepageSection}>
                    <span>
                      <i className="bi bi-grip-vertical text-muted me-2"></i>
                      {SECTIONS[homepageSection] ?? homepageSection}
                    </span>{' '}
                    <i className="bi bi-arrows-move text-primary"></i>
                  </div>
                </Fragment>
              ))}
            </div>
            <small className="text-muted d-block mt-2">اسحب الأقسام لإعادة ترتيبها.</small>
          </div>
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label className="form-label fw-semibold">عدد المشاريع في الصفحة الرئيسية</label>{' '}
              <input
                type="number"
                min={1}
                max={12}
                name="settings[features][projects_limit]"
                className="form-control rounded-4 p-3"
                defaultValue={value('features', 'projects_limit', '4')}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">عدد الأخبار في الصفحة الرئيسية</label>{' '}
              <input
                type="number"
                min={1}
                max={12}
                name="settings[features][news_limit]"
                className="form-control rounded-4 p-3"
                defaultValue={value('features', 'news_limit', '3')}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">نمط عرض المشاريع</label>{' '}
              <select name="settings[features][projects_layout]" className="form-select rounded-4 p-3" defaultValue={projectsLayout}>
                <option value="grid">شبكة</option>
                <option value="list">قائمة</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">نمط عرض الأخبار</label>{' '}
              <select name="settings[features][news_layout]" className="form-select rounded-4 p-3" defaultValue={newsLayout}>
                <option value="grid">شبكة</option>
                <option value="list">قائمة</option>
              </select>
            </div>
          </div>
          <div className="mb-4">
            <label className="form-label fw-semibold">نمط القسم الرئيسي</label>{' '}
            <select name="settings[features][hero_style]" className="form-select rounded-4 p-3" defaultValue={heroStyle}>
              <option value="slider">شرائح متحركة</option>
              <option value="static">شريحة ثابتة</option>
            </select>
          </div>
          <div className="row g-3">
            {Object.entries(FEATURES).map(([featureKey, featureLabel]) => (
              <Fragment key={featureKey}>
                <div className="col-md-6">
                  <input type="hidden" name={`settings[features][${featureKey}]`} value="0" />
                  <div className="form-check form-switch border rounded-4 p-3 ps-5">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      name={`settings[features][${featureKey}]`}
                      value="1"
                      defaultChecked={value('features', featureKey, '1') === '1'}
                    />{' '}
                    <label className="form-check-label fw-semibold">{featureLabel}</label>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
