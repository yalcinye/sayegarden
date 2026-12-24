-- Saye Plant — İlk gün fotoğrafı kurulumu
-- Supabase panelinde SQL Editor'e bu dosyanın tamamını yapıştırıp "Run" deyin.
-- Önce setup.sql çalıştırılmış olmalı (is_admin buradan gelir). Tekrar çalıştırılabilir; veri silmez.
--
-- Nasıl çalışır? Müşteri giriş yapmaz. Önce ilk_gun_basla ile bir kayıt açılır, sonra fotoğraf yalnızca
-- o kaydın adıyla, 15 dakika içinde ve bir kez yüklenebilir. Kayıtları ve fotoğrafları yalnızca admin görür.

create table if not exists public.first_day_photos (
  id uuid primary key default gen_random_uuid(),
  order_no text not null,
  customer text not null,
  arrived_on date not null,       -- müşterinin yazdığı geliş günü
  delivered_at timestamptz,       -- kargonun teslim saati; istenirse admin yazar
  uploaded_at timestamptz,        -- fotoğrafın geldiği an; boşsa yükleme tamamlanmamıştır
  created_at timestamptz not null default now()
);
create index if not exists first_day_photos_order_idx on public.first_day_photos (order_no);
create index if not exists first_day_photos_created_idx on public.first_day_photos (created_at desc);

alter table public.first_day_photos enable row level security;
revoke all on public.first_day_photos from anon, authenticated;
grant select, update, delete on public.first_day_photos to authenticated;

drop policy if exists "first_day_admin" on public.first_day_photos;
create policy "first_day_admin" on public.first_day_photos
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 1. adım: kayıt aç, fotoğrafın dosya adını (id) ver
create or replace function public.ilk_gun_basla(p_order text, p_name text, p_arrived date)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order text := upper(regexp_replace(coalesce(p_order, ''), '[^0-9A-Za-z-]', '', 'g'));
  v_name text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  v_today date := (now() at time zone 'Europe/Istanbul')::date;
  v_id uuid;
begin
  if length(v_order) not between 1 and 20 then raise exception 'siparis_no'; end if;
  if length(v_name) not between 2 and 80 then raise exception 'ad'; end if;
  if p_arrived is null or p_arrived > v_today or p_arrived < v_today - 60 then raise exception 'tarih'; end if;
  -- Kötüye kullanıma karşı sınır: bir sipariş için günde 5, bütün site için saatte 200 kayıt
  if (select count(*) from public.first_day_photos where order_no = v_order and created_at > now() - interval '1 day') >= 5
     or (select count(*) from public.first_day_photos where created_at > now() - interval '1 hour') >= 200
  then raise exception 'cok_fazla'; end if;
  insert into public.first_day_photos (order_no, customer, arrived_on) values (v_order, v_name, p_arrived) returning id into v_id;
  return v_id;
end $$;

-- Depo kuralı bu soruyu sorar: bu dosya adı için açık bir kayıt var mı?
create or replace function public.ilk_gun_yuklenebilir(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.first_day_photos
    where id::text || '.jpg' = p_name and uploaded_at is null and created_at > now() - interval '15 minutes'
  );
$$;

-- 2. adım: fotoğraf gerçekten yüklendiyse saatini yaz
create or replace function public.ilk_gun_bitir(p_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare v_at timestamptz;
begin
  select created_at into v_at from storage.objects where bucket_id = 'ilk-gun' and name = p_id::text || '.jpg';
  if v_at is null then raise exception 'fotograf_yok'; end if;
  update public.first_day_photos set uploaded_at = v_at where id = p_id and uploaded_at is null;
  return v_at;
end $$;

revoke execute on function public.ilk_gun_basla(text, text, date), public.ilk_gun_bitir(uuid), public.ilk_gun_yuklenebilir(text) from public;
grant execute on function public.ilk_gun_basla(text, text, date), public.ilk_gun_bitir(uuid), public.ilk_gun_yuklenebilir(text) to anon, authenticated;

-- Fotoğraf deposu: gizli, yalnızca JPG, en fazla 3 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ilk-gun', 'ilk-gun', false, 3145728, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg'];

drop policy if exists "ilk_gun_musteri_yukler" on storage.objects;
create policy "ilk_gun_musteri_yukler" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'ilk-gun' and public.ilk_gun_yuklenebilir(name));

drop policy if exists "ilk_gun_admin_gorur" on storage.objects;
create policy "ilk_gun_admin_gorur" on storage.objects
  for select to authenticated
  using (bucket_id = 'ilk-gun' and (select public.is_admin()));

drop policy if exists "ilk_gun_admin_siler" on storage.objects;
create policy "ilk_gun_admin_siler" on storage.objects
  for delete to authenticated
  using (bucket_id = 'ilk-gun' and (select public.is_admin()));

-- Kontrol: "hazır" yazmalı ve yonetenler sütununda yalnızca sizin e-postanız olmalı.
select 'hazır' as ilk_gun_fotografi,
  (select string_agg(u.email, ', ') from public.admins a join auth.users u on u.id = a.user_id) as yonetenler
from storage.buckets where id = 'ilk-gun' and not public;
