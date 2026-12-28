-- Tightens the original tables: values are checked by the database, and only the indexes the website uses remain.

-- Dates are always filled in (UTC, as the website writes them)
ALTER TABLE audit_logs
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL;
ALTER TABLE blog
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL,
  ALTER updated_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER updated_at SET NOT NULL;
ALTER TABLE cities
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL,
  ALTER updated_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER updated_at SET NOT NULL;
ALTER TABLE contact_messages
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL;
ALTER TABLE events
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL,
  ALTER updated_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER updated_at SET NOT NULL;
ALTER TABLE join_applications
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL;
ALTER TABLE media
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL;
ALTER TABLE news
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL,
  ALTER updated_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER updated_at SET NOT NULL;
ALTER TABLE newsletter_subscribers
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL;
ALTER TABLE password_resets
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL;
ALTER TABLE projects
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL,
  ALTER updated_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER updated_at SET NOT NULL;
ALTER TABLE settings
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL,
  ALTER updated_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER updated_at SET NOT NULL;
ALTER TABLE site_visit_logs
  ALTER visited_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER visited_at SET NOT NULL;
ALTER TABLE site_visits
  ALTER first_seen_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER first_seen_at SET NOT NULL,
  ALTER last_seen_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER last_seen_at SET NOT NULL;
ALTER TABLE sliders
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL,
  ALTER updated_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER updated_at SET NOT NULL;
ALTER TABLE sponsors
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL,
  ALTER updated_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER updated_at SET NOT NULL;
ALTER TABLE team
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL,
  ALTER updated_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER updated_at SET NOT NULL;
ALTER TABLE users
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL,
  ALTER updated_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER updated_at SET NOT NULL;
ALTER TABLE event_registrations
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL;
ALTER TABLE project_registrations
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL;
ALTER TABLE project_sponsors
  ALTER created_at SET DEFAULT (now() AT TIME ZONE 'UTC'), ALTER created_at SET NOT NULL;

-- Only values the website knows
ALTER TABLE blog_translations ADD CONSTRAINT blog_translations_locale_check CHECK (locale IN ('ar', 'en'));
ALTER TABLE event_translations ADD CONSTRAINT event_translations_locale_check CHECK (locale IN ('ar', 'en'));
ALTER TABLE news_translations ADD CONSTRAINT news_translations_locale_check CHECK (locale IN ('ar', 'en'));
ALTER TABLE project_translations ADD CONSTRAINT project_translations_locale_check CHECK (locale IN ('ar', 'en'));
ALTER TABLE slider_translations ADD CONSTRAINT slider_translations_locale_check CHECK (locale IN ('ar', 'en'));
ALTER TABLE team_translations ADD CONSTRAINT team_translations_locale_check CHECK (locale IN ('ar', 'en'));
ALTER TABLE cities ADD CONSTRAINT cities_is_active_check CHECK (is_active IN (0, 1));
ALTER TABLE sponsors ADD CONSTRAINT sponsors_is_active_check CHECK (is_active IN (0, 1));
ALTER TABLE contact_messages ADD CONSTRAINT contact_messages_is_read_check CHECK (is_read IN (0, 1));
ALTER TABLE projects ADD CONSTRAINT projects_allow_enrollment_check CHECK (allow_enrollment IN (0, 1));
ALTER TABLE users ADD CONSTRAINT users_two_factor_enabled_check CHECK (two_factor_enabled IN (0, 1));
ALTER TABLE projects ADD CONSTRAINT projects_status_check CHECK (status IN ('ongoing', 'completed'));
ALTER TABLE news ADD CONSTRAINT news_status_check CHECK (status IN ('draft', 'published'));
ALTER TABLE sliders ADD CONSTRAINT sliders_image_focus_check CHECK (image_focus_x BETWEEN 0 AND 100 AND image_focus_y BETWEEN 0 AND 100);
ALTER TABLE media ADD CONSTRAINT media_file_size_check CHECK (file_size >= 0);
ALTER TABLE site_visits ADD CONSTRAINT site_visits_visit_count_check CHECK (visit_count > 0);

-- One row for each visitor, and one text for each language
ALTER TABLE site_visit_logs ADD CONSTRAINT site_visit_logs_visitor_key_key UNIQUE (visitor_key);
ALTER TABLE blog ADD CONSTRAINT blog_slug_key UNIQUE (slug);
ALTER TABLE blog_translations ADD CONSTRAINT blog_translations_blog_id_locale_key UNIQUE (blog_id, locale);

-- Up to eight page addresses of up to 255 characters each
ALTER TABLE site_visit_logs ALTER visited_path TYPE text;

-- Indexes the website never reads only slow down saving. Visit rows change on every page view:
-- without indexes on the changing columns, and with free space in each page, those updates stay cheap.
DROP INDEX
  audit_logs_action_idx,
  audit_logs_admin_id_idx,
  blog_translations_blog_id_idx,
  contact_messages_email_idx,
  contact_messages_is_read_created_at_idx,
  contact_messages_is_read_idx,
  event_registrations_created_at_idx,
  event_registrations_email_idx,
  event_registrations_event_id_idx,
  event_registrations_ip_address_idx,
  event_translations_locale_idx,
  events_created_at_idx,
  events_event_date_idx,
  join_applications_email_idx,
  join_applications_status_created_at_idx,
  join_applications_status_idx,
  media_created_at_idx,
  media_file_type_idx,
  news_created_at_idx,
  news_status_idx,
  news_translations_locale_idx,
  password_resets_expires_at_idx,
  project_registrations_created_at_idx,
  project_registrations_email_idx,
  project_registrations_ip_address_idx,
  project_registrations_project_id_idx,
  project_translations_locale_idx,
  projects_allow_enrollment_idx,
  projects_created_at_idx,
  projects_status_allow_enrollment_idx,
  projects_status_idx,
  settings_group_idx,
  site_visit_logs_ip_address_idx,
  site_visit_logs_visited_at_idx,
  site_visit_logs_visited_path_idx,
  site_visit_logs_visitor_key_idx,
  site_visits_ip_address_idx,
  site_visits_last_seen_at_idx,
  slider_translations_locale_idx,
  sliders_created_at_idx,
  sliders_sort_order_idx,
  sponsors_is_active_sort_order_id_idx,
  sponsors_is_active_sort_order_idx,
  team_created_at_idx,
  team_sort_order_idx,
  team_translations_locale_idx,
  users_role_created_at_idx;
CREATE INDEX event_registrations_event_id_created_at_idx ON event_registrations (event_id, created_at DESC);
CREATE INDEX project_registrations_project_id_created_at_idx ON project_registrations (project_id, created_at DESC);
CREATE INDEX join_applications_created_at_idx ON join_applications (created_at);
ALTER TABLE site_visits SET (fillfactor = 80);
ALTER TABLE site_visit_logs SET (fillfactor = 80);

COMMENT ON TABLE audit_logs IS 'What administrators did. admin_id has no foreign key: entries outlive removed accounts.';
COMMENT ON TABLE site_visits IS 'One row for each visitor address, with the number of visits.';
COMMENT ON TABLE site_visit_logs IS 'The first eight pages each visitor address opened.';
COMMENT ON COLUMN site_visits.visitor_key IS 'SHA-256 of ip_address';
COMMENT ON COLUMN password_resets.token_hash IS 'SHA-256 of the token in the reset link';
COMMENT ON TABLE blog IS 'From the original database; the website does not use it.';
COMMENT ON TABLE blog_translations IS 'From the original database; the website does not use it.';
COMMENT ON TABLE newsletter_subscribers IS 'From the original database; the website does not use it.';
