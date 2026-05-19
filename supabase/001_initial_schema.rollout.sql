-- ROLLOUT: 001_initial_schema.sql
-- Applies schema changes safely. Run this instead of the raw migration.
BEGIN;

-- 1) Tables (IF NOT EXISTS — safe to re-run)
CREATE TABLE IF NOT EXISTS public.feature_flags (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL DEFAULT 'boolean',
  enabled BOOLEAN NOT NULL DEFAULT true,
  value JSONB DEFAULT 'true'::jsonb,
  category TEXT DEFAULT 'core',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cms_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  locale TEXT NOT NULL DEFAULT 'en',
  published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(slug, locale)
);

CREATE TABLE IF NOT EXISTS public.cms_blog_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT,
  category TEXT,
  cover_image_url TEXT,
  published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.upcoming_projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  long_description TEXT,
  status TEXT NOT NULL DEFAULT 'planning',
  category TEXT,
  features JSONB DEFAULT '[]'::jsonb,
  technologies JSONB DEFAULT '[]'::jsonb,
  feature_flag_id TEXT,
  is_active BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2) RLS
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upcoming_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- 3) Helper function for admin check
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- 4) Policies (DROP + RECREATE for idempotency)
DO $$ BEGIN DROP POLICY IF EXISTS "public_select_feature_flags" ON public.feature_flags; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "public_select_feature_flags" ON public.feature_flags FOR SELECT USING (true);

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_feature_flags" ON public.feature_flags; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_feature_flags" ON public.feature_flags FOR ALL USING (public.is_admin());

DO $$ BEGIN DROP POLICY IF EXISTS "users_select_own_profile" ON public.profiles; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "users_select_own_profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_profiles" ON public.profiles; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_profiles" ON public.profiles FOR ALL USING (public.is_admin());

DO $$ BEGIN DROP POLICY IF EXISTS "public_select_published_pages" ON public.cms_pages; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "public_select_published_pages" ON public.cms_pages FOR SELECT USING (published = true);

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_cms_pages" ON public.cms_pages; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_cms_pages" ON public.cms_pages FOR ALL USING (public.is_admin());

DO $$ BEGIN DROP POLICY IF EXISTS "public_select_published_blog" ON public.cms_blog_posts; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "public_select_published_blog" ON public.cms_blog_posts FOR SELECT USING (published = true);

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_blog_posts" ON public.cms_blog_posts; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_blog_posts" ON public.cms_blog_posts FOR ALL USING (public.is_admin());

DO $$ BEGIN DROP POLICY IF EXISTS "public_select_active_projects" ON public.upcoming_projects; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "public_select_active_projects" ON public.upcoming_projects FOR SELECT USING (is_active = true);

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_upcoming_projects" ON public.upcoming_projects; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_upcoming_projects" ON public.upcoming_projects FOR ALL USING (public.is_admin());

DO $$ BEGIN DROP POLICY IF EXISTS "public_select_site_settings" ON public.site_settings; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "public_select_site_settings" ON public.site_settings FOR SELECT USING (true);

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_site_settings" ON public.site_settings; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_site_settings" ON public.site_settings FOR ALL USING (public.is_admin());

-- 5) Triggers
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DO $$ BEGIN
  CREATE TRIGGER update_feature_flags_updated_at BEFORE UPDATE ON public.feature_flags FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_cms_pages_updated_at BEFORE UPDATE ON public.cms_pages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_cms_blog_posts_updated_at BEFORE UPDATE ON public.cms_blog_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_upcoming_projects_updated_at BEFORE UPDATE ON public.upcoming_projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 6) Seed feature flags
INSERT INTO public.feature_flags (id, name, description, type, enabled, value, category) VALUES
  ('home_page', 'Home Page', 'Public home page', 'boolean', true, 'true', 'core'),
  ('about_page', 'About Page', 'Public about page', 'boolean', true, 'true', 'core'),
  ('contact_page', 'Contact Page', 'Public contact page', 'boolean', true, 'true', 'core'),
  ('careers_page', 'Careers Page', 'Public careers page', 'boolean', false, 'true', 'core'),
  ('partners_page', 'Partners Page', 'Public partners page', 'boolean', true, 'true', 'core'),
  ('blog_page', 'Blog Page', 'Public blog page', 'boolean', true, 'true', 'core'),
  ('upcoming_page', 'Upcoming Projects Page', 'Public upcoming projects', 'boolean', true, 'true', 'core'),
  ('dark_mode', 'Dark Mode', 'Dark theme', 'boolean', true, 'true', 'core'),
  ('project_questhunt', 'QuestHunt', 'Display QuestHunt', 'boolean', true, 'true', 'project'),
  ('project_storyforge', 'StoryForge', 'Display StoryForge', 'boolean', false, 'true', 'project'),
  ('project_librakeeper', 'LibraKeeper', 'Display LibraKeeper', 'boolean', false, 'true', 'project'),
  ('project_velvetgalaxy', 'VelvetGalaxy', 'Display VelvetGalaxy', 'boolean', false, 'true', 'project'),
  ('project_ascentlegacy', 'AscentLegacy', 'Display AscentLegacy', 'boolean', false, 'true', 'project'),
  ('project_gamehub', 'GameHub', 'Display GameHub', 'boolean', false, 'true', 'project'),
  ('admin_dashboard', 'Admin Dashboard', 'Admin panel', 'boolean', true, 'true', 'admin'),
  ('admin_feature_flags', 'Admin Feature Flags', 'Manage flags', 'boolean', true, 'true', 'admin'),
  ('admin_cms', 'Admin CMS', 'Content management', 'boolean', true, 'true', 'admin'),
  ('admin_analytics', 'Admin Analytics', 'Analytics dashboard', 'boolean', false, 'true', 'admin'),
  ('admin_settings', 'Admin Settings', 'Site settings', 'boolean', true, 'true', 'admin'),
  ('newsletter_signup', 'Newsletter Signup', 'Newsletter panel', 'boolean', false, 'true', 'experimental'),
  ('sponsors_page', 'Sponsors Page', 'Sponsors page', 'boolean', false, 'true', 'experimental'),
  ('i18n_french', 'French Language Support', 'French translations and locale switcher', 'boolean', true, 'true', 'core'),
  ('i18n_extended_locales', 'Extended Locale Support', 'Additional languages beyond EN/FR', 'boolean', false, 'true', 'experimental')
ON CONFLICT (id) DO NOTHING;

COMMIT;
