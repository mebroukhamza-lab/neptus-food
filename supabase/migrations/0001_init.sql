-- Neptus Food: initial schema
-- Every row belongs to a business; row-level security makes sure a user
-- only ever sees the businesses they are a member of.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.businesses (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(trim(name)) > 0),
  currency    text not null default 'MAD',
  created_at  timestamptz not null default now()
);

create table public.business_members (
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  role        text not null default 'owner' check (role in ('owner', 'manager')),
  created_at  timestamptz not null default now(),
  primary key (business_id, user_id)
);

create table public.suppliers (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),
  whatsapp    text,               -- international format, digits only, e.g. 212612345678
  created_at  timestamptz not null default now()
);

create table public.products (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  supplier_id uuid references public.suppliers(id) on delete set null,
  name        text not null check (length(trim(name)) > 0),
  unit        text not null default 'piece' check (unit in ('kg', 'g', 'l', 'ml', 'piece', 'pack')),
  min_level   numeric(12,3) not null default 0 check (min_level >= 0),
  unit_cost   numeric(12,2) not null default 0 check (unit_cost >= 0),
  archived    boolean not null default false,
  created_at  timestamptz not null default now()
);

-- One row per stock change. Current stock = sum(qty) per product.
--   in     : delivery received        (qty > 0)
--   waste  : spoiled / broken / staff (qty < 0)
--   adjust : stock count correction   (qty signed: counted - expected)
create table public.stock_movements (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  type        text not null check (type in ('in', 'waste', 'adjust')),
  qty         numeric(12,3) not null,
  unit_cost   numeric(12,2),      -- price paid, for deliveries
  reason      text,               -- for waste: expired | spoiled | broken | staff | other
  note        text,
  created_by  uuid references auth.users(id) default auth.uid(),
  created_at  timestamptz not null default now(),
  check (
    (type = 'in'    and qty > 0) or
    (type = 'waste' and qty < 0) or
    (type = 'adjust')
  )
);

create index on public.business_members (user_id);
create index on public.suppliers (business_id);
create index on public.products (business_id);
create index on public.stock_movements (business_id, created_at desc);
create index on public.stock_movements (product_id);

-- Current stock per product
create view public.product_stock
with (security_invoker = true) as
select
  p.id           as product_id,
  p.business_id,
  p.name,
  p.unit,
  p.min_level,
  p.unit_cost,
  p.supplier_id,
  p.archived,
  coalesce(sum(m.qty), 0)::numeric(12,3) as stock
from public.products p
left join public.stock_movements m on m.product_id = p.id
group by p.id;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

create or replace function public.is_member(b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.business_members
    where business_id = b and user_id = auth.uid()
  );
$$;

alter table public.businesses       enable row level security;
alter table public.business_members enable row level security;
alter table public.suppliers        enable row level security;
alter table public.products         enable row level security;
alter table public.stock_movements  enable row level security;

create policy "members read business" on public.businesses
  for select using (public.is_member(id));
create policy "members update business" on public.businesses
  for update using (public.is_member(id));

create policy "read own memberships" on public.business_members
  for select using (user_id = auth.uid());

create policy "members manage suppliers" on public.suppliers
  for all using (public.is_member(business_id)) with check (public.is_member(business_id));

create policy "members manage products" on public.products
  for all using (public.is_member(business_id)) with check (public.is_member(business_id));

create policy "members read movements" on public.stock_movements
  for select using (public.is_member(business_id));
create policy "members add movements" on public.stock_movements
  for insert with check (
    public.is_member(business_id)
    and exists (select 1 from public.products p
                where p.id = product_id and p.business_id = stock_movements.business_id)
  );

-- ---------------------------------------------------------------------------
-- Create a business and make the caller its owner, in one step
-- ---------------------------------------------------------------------------

create or replace function public.create_business(business_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  insert into public.businesses (name) values (trim(business_name))
  returning id into new_id;

  insert into public.business_members (business_id, user_id, role)
  values (new_id, auth.uid(), 'owner');

  return new_id;
end;
$$;

revoke all on function public.create_business(text) from public;
grant execute on function public.create_business(text) to authenticated;

-- ---------------------------------------------------------------------------
-- API access: only signed-in users, and row-level security above still decides
-- which rows they see. Explicit so it works even when Supabase does not grant
-- access to new tables automatically.
-- ---------------------------------------------------------------------------

grant usage on schema public to authenticated;
grant select, update on public.businesses to authenticated;
grant select on public.business_members to authenticated;
grant select, insert, update, delete on public.suppliers to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert on public.stock_movements to authenticated;
grant select on public.product_stock to authenticated;
grant execute on function public.is_member(uuid) to authenticated;
