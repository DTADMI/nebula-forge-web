-- ROLLBACK: 003_add_supporting_tables.sql
BEGIN;

DROP TRIGGER IF EXISTS update_rate_limit_overrides_updated_at ON public.rate_limit_overrides;
DROP TRIGGER IF EXISTS update_testimonials_updated_at ON public.testimonials;
DROP TRIGGER IF EXISTS update_newsletter_subscribers_updated_at ON public.newsletter_subscribers;

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_rate_limits" ON public.rate_limit_overrides; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_testimonials" ON public.testimonials; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "public_select_published_testimonials" ON public.testimonials; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_newsletter" ON public.newsletter_subscribers; EXCEPTION WHEN undefined_object THEN NULL; END $$;

DROP TABLE IF EXISTS public.rate_limit_overrides CASCADE;
DROP TABLE IF EXISTS public.testimonials CASCADE;
DROP TABLE IF EXISTS public.newsletter_subscribers CASCADE;

COMMIT;
