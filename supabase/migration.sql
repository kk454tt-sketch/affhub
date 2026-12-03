create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable
as $$ select exists (select 1 from public.admins where user_id = auth.uid()); $$;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  image_path text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_links (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  country_code text not null check (country_code in ('US','IN','BR','MX','DE','UK','FR','CA','IT','TR','ES','JP','AU','NL','SA','AE','SG')),
  url text not null check (url ~* '^https://'),
  in_stock boolean not null default true,
  unique (product_id, country_code)
);
create index product_links_product_id_idx on public.product_links(product_id);

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create trigger products_updated_at before update on public.products
for each row execute function public.set_updated_at();

alter table public.admins enable row level security;
alter table public.products enable row level security;
alter table public.product_links enable row level security;

create policy "admin reads own row" on public.admins for select using (user_id = auth.uid());

create policy "public reads published products" on public.products
  for select using (is_published = true);
create policy "admin manages products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads links of published products" on public.product_links
  for select using (exists (select 1 from public.products p
    where p.id = product_links.product_id and p.is_published = true));
create policy "admin manages links" on public.product_links
  for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
  on conflict (id) do nothing;
create policy "admin reads product images" on storage.objects
  for select using (bucket_id = 'product-images' and public.is_admin());
create policy "admin uploads product images" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin());
create policy "admin updates product images" on storage.objects
  for update using (bucket_id = 'product-images' and public.is_admin());
create policy "admin deletes product images" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_admin());
