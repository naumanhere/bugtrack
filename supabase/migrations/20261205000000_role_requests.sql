-- Preserve profiles.role as the approved permission source. Signup metadata is
-- copied only into requested_role; it is never used to grant a role.
alter table public.profiles
  add column if not exists requested_role text,
  add column if not exists approval_status text not null default 'pending';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_requested_role_check'
  ) then
    alter table public.profiles
      add constraint profiles_requested_role_check
      check (requested_role is null or requested_role in ('administrator', 'tester', 'developer'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_approval_status_check'
  ) then
    alter table public.profiles
      add constraint profiles_approval_status_check
      check (approval_status in ('pending', 'approved', 'rejected'));
  end if;
end;
$$;

-- Existing assigned roles remain assigned; role-less accounts are pending.
update public.profiles
set approval_status = case when role is null then 'pending' else 'approved' end
where approval_status = 'pending';

create or replace function public.enforce_profile_role_approval()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  signup_metadata jsonb;
begin
  if tg_op = 'INSERT' then
    -- Ensure metadata from public signup cannot become a trusted role.
    new.role := null;
    select u.raw_user_meta_data into signup_metadata
    from auth.users as u where u.id = new.id;
    if new.full_name is null then
      new.full_name := coalesce(signup_metadata ->> 'full_name', signup_metadata ->> 'name');
    end if;
    if new.requested_role is null then
      new.requested_role := case
        when signup_metadata ->> 'requested_role' in ('administrator', 'tester', 'developer')
          then signup_metadata ->> 'requested_role'
        else null
      end;
    end if;
    new.approval_status := 'pending';
    return new;
  end if;

  -- Authenticated users may not edit either trusted authorization or their
  -- submitted request. Trusted SQL Editor operators can approve the request.
  if auth.role() in ('anon', 'authenticated') and (new.role is distinct from old.role
      or new.requested_role is distinct from old.requested_role
      or new.approval_status is distinct from old.approval_status) then
    raise exception 'Profile role requests require trusted administrator approval';
  end if;

  if new.role is null then
    new.approval_status := case when new.approval_status = 'rejected' then 'rejected' else 'pending' end;
  else
    new.approval_status := 'approved';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_enforce_role_approval on public.profiles;
drop trigger if exists zzzz_profiles_enforce_role_approval on public.profiles;
create trigger zzzz_profiles_enforce_role_approval
before insert or update on public.profiles
for each row execute function public.enforce_profile_role_approval();

-- Prevent authenticated clients from inserting a trusted profile row directly.
-- The existing Auth user trigger runs with its definer privileges and remains
-- responsible for profile creation.
revoke insert, update (role, requested_role, approval_status)
on public.profiles from authenticated;

