-- MIGRATION: 004_admin_profile_provisioning.sql
-- Adds profile auto-provisioning for auth users and a restricted admin promotion function.

BEGIN;

CREATE OR REPLACE FUNCTION public.handle_auth_user_profile()
RETURNS TRIGGER AS $$
DECLARE
  resolved_display_name TEXT;
BEGIN
  resolved_display_name := NULLIF(
    COALESCE(
      NEW.raw_user_meta_data ->> 'display_name',
      NEW.raw_user_meta_data ->> 'full_name',
      split_part(COALESCE(NEW.email, ''), '@', 1)
    ),
    ''
  );

  INSERT INTO public.profiles (id, email, display_name, role)
  VALUES (NEW.id, NEW.email, resolved_display_name, 'user')
  ON CONFLICT (id) DO UPDATE
  SET
    email = COALESCE(EXCLUDED.email, public.profiles.email),
    display_name = COALESCE(public.profiles.display_name, EXCLUDED.display_name),
    updated_at = now();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE OR REPLACE FUNCTION public.provision_admin_profile(
  p_user_id UUID DEFAULT NULL,
  p_email TEXT DEFAULT NULL,
  p_display_name TEXT DEFAULT NULL
)
RETURNS public.profiles AS $$
DECLARE
  target_user auth.users%ROWTYPE;
  target_profile public.profiles%ROWTYPE;
  resolved_display_name TEXT;
BEGIN
  IF p_user_id IS NULL AND p_email IS NULL THEN
    RAISE EXCEPTION 'Either p_user_id or p_email must be provided.';
  END IF;

  SELECT *
  INTO target_user
  FROM auth.users
  WHERE (p_user_id IS NOT NULL AND id = p_user_id)
     OR (p_user_id IS NULL AND p_email IS NOT NULL AND lower(email) = lower(p_email))
  ORDER BY created_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Auth user not found for the provided identifier.';
  END IF;

  resolved_display_name := NULLIF(
    COALESCE(
      p_display_name,
      target_user.raw_user_meta_data ->> 'display_name',
      target_user.raw_user_meta_data ->> 'full_name',
      split_part(COALESCE(target_user.email, ''), '@', 1)
    ),
    ''
  );

  INSERT INTO public.profiles (id, email, display_name, role)
  VALUES (target_user.id, target_user.email, resolved_display_name, 'admin')
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    display_name = COALESCE(EXCLUDED.display_name, public.profiles.display_name),
    role = 'admin',
    updated_at = now()
  RETURNING *
  INTO target_profile;

  RETURN target_profile;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_auth_user_profile();

-- Backfill any existing auth users that do not yet have a profile row.
INSERT INTO public.profiles (id, email, display_name, role)
SELECT
  users.id,
  users.email,
  NULLIF(
    COALESCE(
      users.raw_user_meta_data ->> 'display_name',
      users.raw_user_meta_data ->> 'full_name',
      split_part(COALESCE(users.email, ''), '@', 1)
    ),
    ''
  ),
  'user'
FROM auth.users AS users
LEFT JOIN public.profiles AS profiles
  ON profiles.id = users.id
WHERE profiles.id IS NULL;

REVOKE ALL ON FUNCTION public.handle_auth_user_profile() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.provision_admin_profile(UUID, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.provision_admin_profile(UUID, TEXT, TEXT) FROM anon;
REVOKE ALL ON FUNCTION public.provision_admin_profile(UUID, TEXT, TEXT) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.provision_admin_profile(UUID, TEXT, TEXT) TO service_role;

COMMIT;
