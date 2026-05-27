-- Nebula Forge Digital Studio - Initial Schema
-- Run this migration first when setting up the Supabase project.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Feature Flags table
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

ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for feature flags"
  ON public.feature_flags
  FOR SELECT
  USING (true);

CREATE POLICY "Admin full access for feature flags"
  ON public.feature_flags
  FOR ALL
  USING (public.is_admin());

-- Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admin full access for profiles"
  ON public.profiles
  FOR ALL
  USING (public.is_admin());

-- CMS Pages table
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

ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read published pages"
  ON public.cms_pages
  FOR SELECT
  USING (published = true);

CREATE POLICY "Admin full access for cms_pages"
  ON public.cms_pages
  FOR ALL
  USING (public.is_admin());

-- CMS Blog Posts table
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

ALTER TABLE public.cms_blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read published blog posts"
  ON public.cms_blog_posts
  FOR SELECT
  USING (published = true);

CREATE POLICY "Admin full access for blog posts"
  ON public.cms_blog_posts
  FOR ALL
  USING (public.is_admin());

-- Upcoming Projects table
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

ALTER TABLE public.upcoming_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active upcoming projects"
  ON public.upcoming_projects
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin full access for upcoming projects"
  ON public.upcoming_projects
  FOR ALL
  USING (public.is_admin());

-- Site Settings table
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Helper function for admin-only policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE POLICY "Public read site settings"
  ON public.site_settings
  FOR SELECT
  USING (true);

CREATE POLICY "Admin full access for site settings"
  ON public.site_settings
  FOR ALL
  USING (public.is_admin());

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE TRIGGER update_feature_flags_updated_at
  BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cms_pages_updated_at
  BEFORE UPDATE ON public.cms_pages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cms_blog_posts_updated_at
  BEFORE UPDATE ON public.cms_blog_posts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_upcoming_projects_updated_at
  BEFORE UPDATE ON public.upcoming_projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default feature flags
INSERT INTO public.feature_flags (id, name, description, type, enabled, value, category) VALUES
  ('home_page', 'Home Page', 'Public home page with company and product overview', 'boolean', true, 'true', 'core'),
  ('about_page', 'About Page', 'Public about page with company story and team', 'boolean', true, 'true', 'core'),
  ('contact_page', 'Contact Page', 'Public contact page with support and inquiry channels', 'boolean', true, 'true', 'core'),
  ('careers_page', 'Careers Page', 'Public careers page with job listings', 'boolean', false, 'true', 'core'),
  ('partners_page', 'Partners Page', 'Public partners page and inquiry form', 'boolean', true, 'true', 'core'),
  ('blog_page', 'Blog Page', 'Public blog page and articles', 'boolean', true, 'true', 'core'),
  ('upcoming_page', 'Upcoming Projects Page', 'Public upcoming projects page', 'boolean', true, 'true', 'core'),
  ('dark_mode', 'Dark Mode', 'Dark theme support', 'boolean', true, 'true', 'core'),
  ('project_questhunt', 'QuestHunt Project', 'Display QuestHunt in the product showcase', 'boolean', true, 'true', 'project'),
  ('project_storyforge', 'StoryForge Project', 'Display StoryForge as an upcoming project', 'boolean', false, 'true', 'project'),
  ('project_librakeeper', 'LibraKeeper Project', 'Display LibraKeeper as an upcoming project', 'boolean', false, 'true', 'project'),
  ('project_velvetgalaxy', 'VelvetGalaxy Project', 'Display VelvetGalaxy as an upcoming project', 'boolean', false, 'true', 'project'),
  ('project_ascentlegacy', 'AscentLegacy Project', 'Display AscentLegacy as an upcoming project', 'boolean', false, 'true', 'project'),
  ('project_gamehub', 'GameHub Project', 'Display GameHub as an upcoming project', 'boolean', false, 'true', 'project'),
  ('admin_dashboard', 'Admin Dashboard', 'Administrative control panel', 'boolean', true, 'true', 'admin'),
  ('admin_feature_flags', 'Admin Feature Flags', 'Manage feature flags from admin dashboard', 'boolean', true, 'true', 'admin'),
  ('admin_cms', 'Admin CMS', 'Content management system', 'boolean', true, 'true', 'admin'),
  ('admin_analytics', 'Admin Analytics', 'Usage analytics dashboard', 'boolean', false, 'true', 'admin'),
  ('admin_settings', 'Admin Settings', 'Admin settings panel', 'boolean', true, 'true', 'admin'),
  ('newsletter_signup', 'Newsletter Signup', 'Public newsletter signup panel', 'boolean', false, 'true', 'experimental'),
  ('sponsors_page', 'Sponsors Page', 'Public sponsors showcase page', 'boolean', false, 'true', 'experimental')
ON CONFLICT (id) DO NOTHING;
