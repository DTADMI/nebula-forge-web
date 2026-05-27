-- 005_security_hardening.rollback.sql
-- Restores direct execution on internal helpers.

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

    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO PUBLIC', fn_signature);
  END LOOP;
END $$;
