-- ROLLBACK: 002_add_inquiry_tables.sql
BEGIN;

DROP TRIGGER IF EXISTS update_partner_inquiries_updated_at ON public.partner_inquiries;
DROP TRIGGER IF EXISTS update_contact_inquiries_updated_at ON public.contact_inquiries;

DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_partner_inquiries" ON public.partner_inquiries; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN DROP POLICY IF EXISTS "admin_all_contact_inquiries" ON public.contact_inquiries; EXCEPTION WHEN undefined_object THEN NULL; END $$;

DROP TABLE IF EXISTS public.partner_inquiries CASCADE;
DROP TABLE IF EXISTS public.contact_inquiries CASCADE;

COMMIT;
