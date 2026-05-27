-- 005_security_hardening.rollout.sql
-- Tightens public SECURITY DEFINER exposure for trigger and admin helpers.

DO $$
DECLARE
  fn_signature TEXT;
BEGIN
  FOREACH fn_signature IN ARRAY ARRAY[
    'public.update_updated_at_column()',
    'public.handle_auth_user_profile()',
    'public.provision_admin_profile(uuid, text, text)'
  ]
  LOOP
    IF to_regprocedure(fn_signature) IS NULL THEN
      CONTINUE;
    END IF;

    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', fn_signature);
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM anon', fn_signature);
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM authenticated', fn_signature);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', fn_signature);
  END LOOP;
END $$;
