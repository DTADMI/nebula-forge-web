-- ROLLBACK: 001_initial_schema.sql
-- Reverts all changes from the rollout. Run with caution in an empty DB context.
BEGIN;

-- Drop triggers
DROP TRIGGER IF EXISTS update_site_settings_updated_at ON public.site_settings;
DROP TRIGGER IF EXISTS update_upcoming_projects_updated_at ON public.upcoming_projects;
DROP TRIGGER IF EXISTS update_cms_blog_posts_updated_at ON public.cms_blog_posts;
DROP TRIGGER IF EXISTS update_cms_pages_updated_at ON public.cms_pages;
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
DROP TRIGGER IF EXISTS update_feature_flags_updated_at ON public.feature_flags;

-- Drop function
DROP FUNCTION IF EXISTS public.update_updated_at_column();
DROP FUNCTION IF EXISTS public.is_admin();

-- Drop policies
DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_site_settings" ON public.site_settings; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "public_select_site_settings" ON public.site_settings; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_upcoming_projects" ON public.upcoming_projects; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "public_select_active_projects" ON public.upcoming_projects; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_blog_posts" ON public.cms_blog_posts; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "public_select_published_blog" ON public.cms_blog_posts; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_cms_pages" ON public.cms_pages; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "public_select_published_pages" ON public.cms_pages; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_profiles" ON public.profiles; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "users_select_own_profile" ON public.profiles; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_feature_flags" ON public.feature_flags; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "public_select_feature_flags" ON public.feature_flags; EXCEPTION WHEN undefined_object THEN NULL; END $$;

-- Drop tables
DROP TABLE IF EXISTS public.site_settings CASCADE;
DROP TABLE IF EXISTS public.upcoming_projects CASCADE;
DROP TABLE IF EXISTS public.cms_blog_posts CASCADE;
DROP TABLE IF EXISTS public.cms_pages CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.feature_flags CASCADE;

COMMIT;
