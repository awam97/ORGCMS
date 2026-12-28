import { readFlash } from '@/lib/flash';
import { getSite } from '@/lib/site';
import { requireAdmin } from '@/lib/admin/auth';
import { hasMailPassword } from '@/lib/admin/mail';
import MailTab, { MAIL_TEST_FORM } from '@/components/admin/MailTab';
import Panel from '@/components/admin/Panel';
import SettingsTabs from '@/components/admin/SettingsTabs';
import { PageHero, VerticalTabs, t } from '@/components/admin/parts';

export default async function Page() {
  const admin = await requireAdmin();
  const [settings, flash, hasPassword] = await Promise.all([getSite(), readFlash(), hasMailPassword()]);
  return (
    <Panel title={t('settings')} scripts={<script src="/assets/js/admin-settings.js" />}>
      <PageHero icon="bi-gear" title={t('settings')} description={t('manage_global_settings')} />
      <form action="/admin/settings/save" method="POST" id="settingsForm">
        <VerticalTabs
          active="general"
          tabs={[
            { id: 'general', icon: 'bi-info-circle', label: t('general_info') },
            { id: 'design', icon: 'bi-palette', label: 'التصميم والهوية' },
            { id: 'features', icon: 'bi-house-gear', label: 'إعدادات الصفحة الرئيسية' },
            { id: 'content', icon: 'bi-file-earmark-richtext', label: t('content_blocks') },
            { id: 'counters', icon: 'bi-bar-chart', label: t('homepage_counters') },
            { id: 'contact', icon: 'bi-telephone', label: t('contact_details') },
            { id: 'seo', icon: 'bi-search', label: t('seo_settings') },
            { id: 'mail', icon: 'bi-envelope-at', label: t('mail_settings') },
          ]}
        >
          <SettingsTabs settings={settings} old={flash.old} />
          <MailTab settings={settings} old={flash.old} hasPassword={hasPassword} testAddress={admin.email} />
        </VerticalTabs>
        <div className="d-flex justify-content-end mb-5">
          <button type="submit" className="btn btn-primary rounded-pill px-5 py-3 shadow-lg" id="saveBtn">
            <i className="bi bi-save me-2"></i>
            {` ${t('save_settings')}`}
          </button>
        </div>
      </form>
      <form action="/admin/settings/test-mail" method="POST" id={MAIL_TEST_FORM}></form>
    </Panel>
  );
}
