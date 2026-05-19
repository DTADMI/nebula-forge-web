-- ROLLOUT: 002_add_inquiry_tables.sql
BEGIN;

CREATE TABLE IF NOT EXISTS public.contact_inquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  source TEXT DEFAULT 'contact_form',
  status TEXT DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_contact_inquiries" ON public.contact_inquiries; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_contact_inquiries" ON public.contact_inquiries FOR ALL USING (public.is_admin());

CREATE TABLE IF NOT EXISTS public.partner_inquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT NOT NULL,
  partner_type TEXT NOT NULL,
  location TEXT,
  message TEXT,
  source TEXT DEFAULT 'partner_form',
  status TEXT DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.partner_inquiries ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_partner_inquiries" ON public.partner_inquiries; EXCEPTION WHEN undefined_object THEN NULL; END $$;
CREATE POLICY "admin_all_partner_inquiries" ON public.partner_inquiries FOR ALL USING (public.is_admin());

DO $$ BEGIN
  CREATE TRIGGER update_contact_inquiries_updated_at BEFORE UPDATE ON public.contact_inquiries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_partner_inquiries_updated_at BEFORE UPDATE ON public.partner_inquiries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

COMMIT;
