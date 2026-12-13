-- Neptus Food: staff accounts (team codes) and recipes
-- Run this once in Supabase -> SQL Editor, after 0001_init.sql.

-- ---------------------------------------------------------------------------
-- Team codes: the owner shares a short code, staff join with it
-- ---------------------------------------------------------------------------

create or replace function public.new_join_code()
returns text
language sql
volatile
as $$
  -- 6 characters, no look-alikes (0/O, 1/I/L)
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', (floor(random() * 31) + 1)::int, 1), '')
  from generate_series(1, 6);
$$;

alter table public.businesses
  add column if not exists join_code text unique default public.new_join_code();

update public.businesses set join_code = public.new_join_code() where join_code is null;

create or replace function public.is_owner(b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.business_members
    where business_id = b and user_id = auth.uid() and role = 'owner'
  );
$$;

-- Only owners can rename the business or see/change the code
drop policy if exists "members update business" on public.businesses;
create policy "owners update business" on public.businesses
  for update using (public.is_owner(id)) with check (public.is_owner(id));

-- Join a business with its code (as a manager / staff member)
create or replace function public.join_business(code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  b uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  select id into b from public.businesses where join_code = upper(trim(code));
  if b is null then
    return null;
  end if;
  insert into public.business_members (business_id, user_id, role)
  values (b, auth.uid(), 'manager')
  on conflict do nothing;
  return b;
end;
$$;

-- Owner: get a fresh code (the old one stops working)
create or replace function public.regenerate_join_code(b uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  c text;
begin
  if not public.is_owner(b) then
    raise exception 'only the owner can do this';
  end if;
  update public.businesses set join_code = public.new_join_code() where id = b returning join_code into c;
  return c;
end;
$$;

-- Members of a business with their email (emails live in auth.users)
create or replace function public.list_members(b uuid)
returns table (user_id uuid, email text, role text, created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select m.user_id, u.email::text, m.role, m.created_at
  from public.business_members m
  join auth.users u on u.id = m.user_id
  where m.business_id = b and public.is_member(b)
  order by m.role desc, m.created_at;
$$;

-- Owner: remove a staff member (never the owner)
create or replace function public.remove_member(b uuid, member_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_owner(b) then
    raise exception 'only the owner can do this';
  end if;
  delete from public.business_members
  where business_id = b and user_id = member_id and role <> 'owner';
end;
$$;

revoke all on function public.join_business(text) from public;
revoke all on function public.regenerate_join_code(uuid) from public;
revoke all on function public.list_members(uuid) from public;
revoke all on function public.remove_member(uuid, uuid) from public;
grant execute on function public.join_business(text) to authenticated;
grant execute on function public.regenerate_join_code(uuid) to authenticated;
grant execute on function public.list_members(uuid) to authenticated;
grant execute on function public.remove_member(uuid, uuid) to authenticated;
grant execute on function public.is_owner(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Recipes: what goes into one dish or drink, to get its cost and margin
-- ---------------------------------------------------------------------------

create table if not exists public.recipes (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),
  sell_price  numeric(12,2) not null default 0 check (sell_price >= 0),
  created_at  timestamptz not null default now()
);

create table if not exists public.recipe_lines (
  id          uuid primary key default gen_random_uuid(),
  recipe_id   uuid not null references public.recipes(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  qty         numeric(12,3) not null check (qty > 0)  -- in the product's unit
);

create index if not exists recipes_business_idx on public.recipes (business_id);
create index if not exists recipe_lines_recipe_idx on public.recipe_lines (recipe_id);

alter table public.recipes enable row level security;
alter table public.recipe_lines enable row level security;

create policy "members manage recipes" on public.recipes
  for all using (public.is_member(business_id)) with check (public.is_member(business_id));

create policy "members manage recipe lines" on public.recipe_lines
  for all
  using (exists (select 1 from public.recipes r where r.id = recipe_id and public.is_member(r.business_id)))
  with check (
    exists (
      select 1 from public.recipes r
      join public.products p on p.id = product_id and p.business_id = r.business_id
      where r.id = recipe_id and public.is_member(r.business_id)
    )
  );

grant select, insert, update, delete on public.recipes to authenticated;
grant select, insert, update, delete on public.recipe_lines to authenticated;
