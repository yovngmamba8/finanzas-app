-- ============================================================================
-- Finanzas Personales — Validación Server-Side de Dominios Permitidos (Supabase)
-- ============================================================================
-- IMPORTANTE: Este script NO crea ninguna tabla nueva ni modifica `public.transactions`.
-- Solo crea una función Postgres para usarla como Auth Hook (`before-user-created`)
-- en Supabase Auth y así blindar los registros con dominios Gmail y Hotmail (.com / .cl).
--
-- PASOS PARA ACTIVAR EN SUPABASE DASHBOARD:
-- 1. Ejecuta este script en: SQL Editor -> New Query -> Run.
-- 2. Ve a: Authentication -> Hooks -> "Before User Created".
-- 3. Activa el hook, selecciona Postgres Function -> schema `public`
--    -> función `validate_user_email_domain`.
-- 4. En Authentication -> Providers -> Email:
--    - Minimum Password Length: 8
--    - Password Requirements: Letters, numbers, and special characters
--    - Confirm Email: Enabled (recomendado)
-- ============================================================================

create or replace function public.validate_user_email_domain(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  user_email text;
  email_domain text;
  allowed_domains constant text[] := array[
    'gmail.com',
    'gmail.cl',
    'hotmail.com',
    'hotmail.cl'
  ];
begin
  user_email := lower(trim(coalesce(event -> 'user' ->> 'email', '')));

  if user_email = '' or position('@' in user_email) = 0 then
    return jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 400,
        'message', 'Debes ingresar un correo electrónico válido.'
      )
    );
  end if;

  email_domain := split_part(user_email, '@', 2);

  if not (email_domain = any(allowed_domains)) then
    return jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 400,
        'message', 'Solo se permiten correos de Gmail o Hotmail con extensión .com o .cl.'
      )
    );
  end if;

  -- Permitir la creación del usuario
  return '{}'::jsonb;
end;
$$;

-- Permisos requeridos por Supabase Auth Hooks (principio de mínimo privilegio)
grant usage on schema public to supabase_auth_admin;
grant execute on function public.validate_user_email_domain(jsonb) to supabase_auth_admin;
revoke execute on function public.validate_user_email_domain(jsonb) from authenticated, anon, public;
