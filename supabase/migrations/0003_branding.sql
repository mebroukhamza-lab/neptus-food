-- Neptus Food: business accent color and logo
-- Run this once in Supabase -> SQL Editor, after 0002_team_recipes.sql.

-- Accent color chosen by the owner (one of the tested presets)
alter table public.businesses
  add column if not exists accent text not null default 'paprika'
  check (accent in ('paprika', 'olive', 'ocean', 'plum', 'amber', 'teal'));

-- Public address of the business logo (stored in the "logos" bucket below)
alter table public.businesses
  add column if not exists logo_url text;

-- ---------------------------------------------------------------------------
-- Logo storage: public bucket, files under "<business_id>/...", owner only
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 1048576, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- First folder of the path must be a business the user owns
create or replace function public.owns_logo_path(path text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  folder text := split_part(path, '/', 1);
begin
  if folder !~ '^[0-9a-f-]{36}$' then
    return false;
  end if;
  return public.is_owner(folder::uuid);
end;
$$;

grant execute on function public.owns_logo_path(text) to authenticated;

drop policy if exists "owners read logos" on storage.objects;
drop policy if exists "owners upload logos" on storage.objects;
drop policy if exists "owners update logos" on storage.objects;
drop policy if exists "owners delete logos" on storage.objects;

create policy "owners read logos" on storage.objects
  for select to authenticated
  using (bucket_id = 'logos' and public.owns_logo_path(name));

create policy "owners upload logos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'logos' and public.owns_logo_path(name));

create policy "owners update logos" on storage.objects
  for update to authenticated
  using (bucket_id = 'logos' and public.owns_logo_path(name));

create policy "owners delete logos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'logos' and public.owns_logo_path(name));
