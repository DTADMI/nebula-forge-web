-- ROLLBACK: 004_admin_profile_provisioning.sql
BEGIN;

DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;

REVOKE ALL ON FUNCTION public.provision_admin_profile(UUID, TEXT, TEXT) FROM service_role;
DROP FUNCTION IF EXISTS public.provision_admin_profile(UUID, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.handle_auth_user_profile();

COMMIT;
