-- ROLLOUT: 003_add_supporting_tables.sql
BEGIN;

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  subscribed BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  role TEXT,
  quote TEXT NOT NULL,
  published BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.rate_limit_overrides (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scope TEXT NOT NULL UNIQUE,
  max_requests INT NOT NULL,
  window_seconds INT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.rate_limit_overrides ENABLE ROW LEVEL SECURITY;

-- RLS policies
DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_newsletter" ON public.newsletter_subscribers; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_newsletter" ON public.newsletter_subscribers FOR ALL USING (public.is_admin());

DO $$ BEGIN DROP POLICY IF EXISTS "public_select_published_testimonials" ON public.testimonials; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "public_select_published_testimonials" ON public.testimonials FOR SELECT USING (published = true);

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_testimonials" ON public.testimonials; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_testimonials" ON public.testimonials FOR ALL USING (public.is_admin());

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_rate_limits" ON public.rate_limit_overrides; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_rate_limits" ON public.rate_limit_overrides FOR ALL USING (public.is_admin());

-- Triggers
DO $$ BEGIN CREATE TRIGGER update_newsletter_subscribers_updated_at BEFORE UPDATE ON public.newsletter_subscribers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column(); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER update_testimonials_updated_at BEFORE UPDATE ON public.testimonials FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column(); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER update_rate_limit_overrides_updated_at BEFORE UPDATE ON public.rate_limit_overrides FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column(); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Seed one testimonial
INSERT INTO public.testimonials (name, role, quote, published, sort_order) VALUES
  ('Early Adopter', 'QuestHunt Player', 'QuestHunt transformed how I explore Montreal. Every walk becomes an adventure!', true, 1)
ON CONFLICT DO NOTHING;

COMMIT;
