-- SASA Party Hall database.
-- Supabase dashboard > SQL Editor > New query > paste this whole file > Run.
-- Safe to run again: it never deletes data.

-- ---------------------------------------------------------------- Admins
-- Only people listed here can use the admin website. Having a login is not enough.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- -------------------------------------------------------------- Bookings
create table if not exists public.bookings (
  id          uuid primary key default gen_random_uuid(),
  event_date  date not null,
  slot        text not null check (slot in ('morning', 'night', 'full')),
  -- pending: customer asked | confirmed: advance paid | blocked: closed by the hall
  status      text not null default 'pending'
              check (status in ('pending', 'confirmed', 'blocked', 'declined', 'cancelled')),
  name        text not null default '',
  phone       text not null default '',
  email       text not null default '',
  event_type  text not null default '',
  guests      int check (guests between 1 and 5000),
  message     text not null default '',
  price       int check (price >= 0),   -- rate shown when the request was made
  admin_note  text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists bookings_date on public.bookings (event_date);

-- One holder per half-day. A full day takes both halves, so it clashes with either.
create unique index if not exists one_morning_per_day on public.bookings (event_date)
  where status in ('confirmed', 'blocked') and slot in ('morning', 'full');
create unique index if not exists one_night_per_day on public.bookings (event_date)
  where status in ('confirmed', 'blocked') and slot in ('night', 'full');

-- ----------------------------------------------------------------- Leads
-- Sent with the enquiry pop-up on the website. Visitors can add one, never read them.
create table if not exists public.leads (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(name) between 1 and 100),
  phone      text not null check (length(phone) between 7 and 15),
  email      text not null default '' check (length(email) <= 200),
  page       text not null default '' check (length(page) <= 100),  -- where on the website it was sent
  status     text not null default 'new' check (status in ('new', 'contacted', 'booked', 'closed')),
  created_at timestamptz not null default now()
);
create index if not exists leads_created on public.leads (created_at desc);

-- ----------------------------------------------------------------- Rates
-- Usual price of each slot. Empty price = website says "Contact us for price".
create table if not exists public.slot_rates (
  slot          text primary key check (slot in ('morning', 'night', 'full')),
  timing        text not null default '',
  weekday_price int check (weekday_price >= 0),
  weekend_price int check (weekend_price >= 0)
);
insert into public.slot_rates (slot) values ('morning'), ('night'), ('full')
  on conflict do nothing;

-- Own price for one date and slot (discount, one-off deal). Wins over every other price.
create table if not exists public.date_rates (
  event_date date not null,
  slot       text not null check (slot in ('morning', 'night', 'full')),
  price      int not null check (price >= 0),
  primary key (event_date, slot)
);

-- Muhurtham days, festivals: highlighted in the calendar and charged at special_price.
alter table public.slot_rates add column if not exists special_price int check (special_price >= 0);

-- Runs only the first time, so dates and rates changed later in the admin are never put back.
do $$
begin
  if to_regclass('public.special_dates') is null then
    create table public.special_dates (
      event_date date primary key,
      name       text not null default 'Muhurtham Day'
    );
    insert into public.special_dates (event_date)
      select make_date(2027, m, d) from (values
      (1, array[15, 18, 19, 20, 24, 26, 27, 30, 31]),
      (2, array[2, 3, 9, 10, 11, 14, 15, 21, 22, 25, 26, 27, 28]),
      (3, array[1, 2, 3, 4, 9, 10, 14]),
      (4, array[18, 19, 21, 23, 24, 25, 26, 27, 28]),
      (5, array[4, 7, 8, 9, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 30, 31]),
      (6, array[1, 5, 9, 10, 11, 12, 13, 15, 16, 17, 19, 20, 21, 26, 27, 28]),
      (7, array[1, 7, 8, 9, 11, 12]),
      (11, array[10, 11, 15, 16, 20, 21, 23, 24, 25, 26, 29]),
      (12, array[2, 7, 8, 9, 12, 13, 14])
      ) as y (m, ds) cross join unnest(ds) as d;
    update public.slot_rates set weekday_price = 28000, weekend_price = 28000, special_price = 32000
      where slot in ('morning', 'night');
    update public.slot_rates set weekday_price = 56000, weekend_price = 56000, special_price = 64000
      where slot = 'full';
  end if;
end $$;

-- ------------------------------------------------------- Ads and gallery
create table if not exists public.ads (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  body        text not null default '',
  button_text text not null default '',
  -- Only site paths, web links and phone links: never javascript: links
  button_link text not null default '' check (button_link = '' or button_link ~ '^(/|https?://|tel:)'),
  placement   text not null default 'slide',
  active      boolean not null default true,
  starts_on   date,
  ends_on     date,
  created_at  timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

create table if not exists public.gallery_photos (
  id         uuid primary key default gen_random_uuid(),
  category   text not null,
  caption    text not null default '',
  portrait   boolean not null default false,
  visible    boolean not null default true,
  created_at timestamptz not null default now()
);

-- Photos and videos live in Cloudinary; only their address is kept here.
alter table public.ads
  add column if not exists media_url text
    check (media_url ~ '^https://res\.cloudinary\.com/[A-Za-z0-9_-]+/(image|video)/upload/[A-Za-z0-9_./-]+$'),
  add column if not exists portrait boolean not null default false;
alter table public.gallery_photos
  add column if not exists url text
    check (url ~ '^https://res\.cloudinary\.com/[A-Za-z0-9_-]+/image/upload/[A-Za-z0-9_./-]+$');

-- slide: first screen of the website | home: banner lower down | popup
alter table public.ads drop constraint if exists ads_placement_check;
alter table public.ads add constraint ads_placement_check check (placement in ('slide', 'home', 'popup'));
alter table public.ads alter column placement set default 'slide';

-- Databases set up before 16 Dec 2026 kept photos in Supabase storage
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'gallery_photos' and column_name = 'path') then
    alter table public.gallery_photos alter column path drop not null, alter column thumb_path drop not null;
  end if;
end $$;

-- Customer videos on Instagram and YouTube. Only their link is kept. The first ones are added only once.
do $$
begin
  if to_regclass('public.testimonials') is null then
    create table public.testimonials (
      id         uuid primary key default gen_random_uuid(),
      url        text not null unique check (
        url ~ '^https://www\.instagram\.com/(reel|p)/[A-Za-z0-9_-]{5,40}/$'
        or url ~ '^https://www\.youtube\.com/(watch\?v=|shorts/)[A-Za-z0-9_-]{11}$'),
      title      text not null default '' check (length(title) <= 60),
      body       text not null default '' check (length(body) <= 120),
      visible    boolean not null default true,
      created_at timestamptz not null default now()
    );
    insert into public.testimonials (url, title, body, created_at) values
      ('https://www.instagram.com/reel/Dg-KQf8vjEN/', 'Hear It From Our Customers', 'Real people, real celebrations, real experiences.', now() - interval '1 minute'),
      ('https://www.instagram.com/reel/DgfGkCNvkXL/', 'A Magical First Birthday', '365 days of love, one unforgettable celebration.', now() - interval '2 minutes'),
      ('https://www.instagram.com/reel/DgK9aPXSoO1/', 'Valasaravakkam''s Happy Faces', 'Our customers’ happiness tells our story best.', now() - interval '3 minutes'),
      ('https://www.instagram.com/reel/DgnAz38PfDG/', 'The Perfect Birthday Spot', 'Decorations, mascots, good food and family moments.', now() - interval '4 minutes');
  end if;
end $$;

create table if not exists public.site_settings (
  id              boolean primary key default true check (id),  -- always one row
  show_gift_offer boolean not null default true
);
insert into public.site_settings default values on conflict do nothing;

-- Booking offer: percent off every slot price, for all event dates or only a range of them.
alter table public.site_settings
  add column if not exists offer_percent int check (offer_percent between 1 and 90),
  add column if not exists offer_from    date,
  add column if not exists offer_to      date,
  add column if not exists offer_special boolean not null default true;  -- also on special dates

-- --------------------------------------------------------------- Billing
-- GST is added on the hall rent and every charge. 0 = no GST.
alter table public.site_settings
  add column if not exists gst_percent int not null default 18 check (gst_percent between 0 and 50);

-- The bill the customer saw when sending the request; later price changes do not touch it.
alter table public.bookings add column if not exists bill jsonb;
-- When the admin last opened the invoice in WhatsApp. Empty = not yet.
alter table public.bookings add column if not exists invoice_sent_at timestamptz;

-- Charges on top of the hall rent. The first ones are added only once.
do $$
begin
  if to_regclass('public.billing_items') is null then
    create table public.billing_items (
      id       uuid primary key default gen_random_uuid(),
      name     text not null check (length(trim(name)) between 1 and 60),
      amount   int not null check (amount between 0 and 10000000),
      -- fixed: on every bill | extra: customer can add it | each: customer says how many
      -- usage: counted after the event, so not in the total
      kind     text not null check (kind in ('fixed', 'extra', 'each', 'usage')),
      unit     text not null default '' check (length(unit) <= 20),  -- each, usage: price is per ...
      position int not null default 0,
      check (kind in ('fixed', 'extra') or trim(unit) <> '')
    );
    insert into public.billing_items (name, amount, kind, unit, position) values
      ('Cleaning', 4000, 'fixed', '', 1),
      ('Electricity', 25, 'usage', 'unit', 2),
      ('LED Screen and DJ', 10000, 'extra', '', 3),
      ('Chair Dressing', 10, 'each', 'chair', 4);
  end if;
end $$;

-- The whole bill for one slot. p_extras: {"<billing item id>": how many}.
-- src/lib/billing.js does the same sums to show the invoice while the customer chooses.
create or replace function public.make_bill(p_price int, p_original int, p_offer int, p_extras jsonb)
returns jsonb language sql stable set search_path = ''
as $$
  with items as (
    select i.*, case i.kind when 'fixed' then 1 when 'extra' then least(w.n, 1) when 'each' then w.n else 0 end as qty
    from public.billing_items i
    cross join lateral (
      select case when p_extras ->> i.id::text ~ '^[0-9]{1,4}$' then (p_extras ->> i.id::text)::int else 0 end as n
    ) w
  ), sums as (
    select p_price + coalesce(sum(qty::bigint * amount), 0)::bigint as subtotal,
      (select s.gst_percent from public.site_settings s) as percent
    from items
  )
  select jsonb_build_object(
    'hall', p_price, 'original', p_original, 'offer', p_offer,
    'lines', (select coalesce(jsonb_agg(jsonb_build_object(
        'name', name, 'unit', unit, 'qty', qty, 'rate', amount, 'amount', qty::bigint * amount) order by position, name), '[]')
      from items where qty > 0),
    'usage', (select coalesce(jsonb_agg(jsonb_build_object(
        'name', name, 'unit', unit, 'rate', amount) order by position, name), '[]')
      from items where kind = 'usage'),
    'subtotal', subtotal,
    'gst_percent', percent,
    'gst', round(subtotal * percent / 100.0)::bigint,
    'total', subtotal + round(subtotal * percent / 100.0)::bigint
  ) from sums
$$;

-- ------------------------------------------- What the website may ask for
-- Free/taken and price per slot. Never returns anything about customers.
drop function if exists public.get_availability(date, date);
create function public.get_availability(from_date date, to_date date)
-- price is what the customer pays; original is the price before the offer, if there is one
returns table (day date, slot text, available boolean, price int, special text, original int, offer int)
language sql stable security definer set search_path = ''
as $$
  select d.day::date, r.slot,
    not exists (
      select 1 from public.bookings b
      where b.event_date = d.day::date
        and b.status in ('confirmed', 'blocked')
        and (b.slot = r.slot or b.slot = 'full' or r.slot = 'full')
    ),
    case when o.offer_percent is null then p.full_price
         else round(p.full_price * (100 - o.offer_percent) / 100.0)::int end,
    x.name,
    case when o.offer_percent is not null then p.full_price end,
    o.offer_percent
  from generate_series(from_date::timestamp, least(to_date, from_date + 62)::timestamp, '1 day') as d(day)
  cross join public.slot_rates r
  left join public.date_rates s on s.event_date = d.day::date and s.slot = r.slot
  left join public.special_dates x on x.event_date = d.day::date
  left join public.site_settings o on o.offer_percent is not null
    and (o.offer_from is null or d.day::date >= o.offer_from)
    and (o.offer_to is null or d.day::date <= o.offer_to)
    and (o.offer_special or x.event_date is null)
  cross join lateral (
    select coalesce(
      s.price,
      case
        when x.event_date is not null then r.special_price
        when extract(isodow from d.day) >= 6 then r.weekend_price
        else r.weekday_price
      end
    ) as full_price
  ) p
$$;

-- Customer asks for a date. Always saved as "pending"; only an admin can confirm.
drop function if exists public.request_booking(date, text, text, text, text, text, int, text);
create or replace function public.request_booking(
  p_date date, p_slot text, p_name text, p_phone text,
  p_email text, p_event_type text, p_guests int, p_message text,
  p_extras jsonb default '{}', p_total bigint default null  -- the total on the customer's screen
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
  a record;
  bill jsonb;
  new_id uuid;
begin
  if p_date is null or p_date < today or p_date > today + 550 then
    raise exception 'Please choose a date from today up to 18 months ahead.';
  end if;
  if length(trim(coalesce(p_name, ''))) not between 1 and 100 then
    raise exception 'Please enter your name.';
  end if;
  if coalesce(p_phone, '') !~ '^[0-9+ -]{7,15}$' then
    raise exception 'Please enter a valid phone number.';
  end if;
  if length(coalesce(p_email, '')) > 200 or length(coalesce(p_event_type, '')) > 60
     or length(coalesce(p_message, '')) > 1500 then
    raise exception 'Some details are too long. Please shorten them.';
  end if;
  if p_guests is null or p_guests not between 1 and 5000 then
    raise exception 'Please enter the expected number of guests.';
  end if;

  select * into a from public.get_availability(p_date, p_date) g where g.slot = p_slot;
  if not found then
    raise exception 'Please choose a slot.';
  end if;
  if not a.available then
    raise exception 'Sorry, that slot has just been booked. Please choose another.';
  end if;
  if (select count(*) from public.bookings b
      where b.phone = trim(p_phone) and b.status = 'pending' and b.event_date >= today) >= 5 then
    raise exception 'You already have several requests waiting. Please call us.';
  end if;

  bill := public.make_bill(a.price, a.original, a.offer, p_extras);
  if p_total is not null and p_total is distinct from (bill ->> 'total')::bigint then
    raise exception 'Our charges have just changed. Please check the new invoice, then send again.';
  end if;

  insert into public.bookings (event_date, slot, name, phone, email, event_type, guests, message, price, bill)
  values (p_date, p_slot, trim(p_name), trim(p_phone), trim(coalesce(p_email, '')),
          trim(coalesce(p_event_type, '')), p_guests, trim(coalesce(p_message, '')), a.price, bill)
  returning id into new_id;
  return upper(left(new_id::text, 8));
end $$;

-- Enquiry pop-up. The same phone number again within a day is not a second lead.
create or replace function public.save_lead(p_name text, p_phone text, p_email text default '', p_page text default '')
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  digits text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  known uuid;
begin
  if length(trim(coalesce(p_name, ''))) not between 1 and 100 then
    raise exception 'Please enter your name.';
  end if;
  if trim(coalesce(p_phone, '')) !~ '^[0-9+ -]{7,15}$' or length(digits) < 7 then
    raise exception 'Please enter a valid phone number.';
  end if;
  if trim(coalesce(p_email, '')) <> '' and (length(trim(p_email)) > 200 or trim(p_email) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$') then
    raise exception 'Please enter a valid email, or leave it empty.';
  end if;

  select l.id into known from public.leads l
    where right(regexp_replace(l.phone, '\D', '', 'g'), 10) = right(digits, 10) and l.created_at > now() - interval '1 day'
    limit 1;
  if known is not null then
    update public.leads set email = trim(p_email) where id = known and email = '' and trim(coalesce(p_email, '')) <> '';
    return;
  end if;
  -- Keeps a script from filling the list
  if (select count(*) from public.leads l where l.created_at > now() - interval '1 hour') >= 100 then
    raise exception 'We are receiving many enquiries. Please call or WhatsApp us.';
  end if;

  insert into public.leads (name, phone, email, page)
  values (trim(p_name), trim(p_phone), trim(coalesce(p_email, '')), left(coalesce(p_page, ''), 100));
end $$;

-- ------------------------------------------------------------ Permissions
alter table public.admins         enable row level security;
alter table public.bookings       enable row level security;
alter table public.leads          enable row level security;
alter table public.slot_rates     enable row level security;
alter table public.date_rates     enable row level security;
alter table public.special_dates  enable row level security;
alter table public.billing_items  enable row level security;
alter table public.ads            enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.testimonials   enable row level security;
alter table public.site_settings  enable row level security;

revoke all on public.admins, public.bookings, public.leads, public.slot_rates, public.date_rates, public.special_dates,
  public.billing_items, public.ads, public.gallery_photos, public.testimonials, public.site_settings from anon, authenticated;
grant select on public.slot_rates, public.billing_items, public.ads, public.gallery_photos, public.testimonials, public.site_settings to anon;
grant select, insert, update, delete on public.bookings, public.leads, public.slot_rates, public.date_rates, public.special_dates,
  public.billing_items, public.ads, public.gallery_photos, public.testimonials, public.site_settings to authenticated;

revoke execute on function public.is_admin(), public.get_availability(date, date), public.make_bill(int, int, int, jsonb),
  public.save_lead(text, text, text, text),
  public.request_booking(date, text, text, text, text, text, int, text, jsonb, bigint) from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.get_availability(date, date), public.save_lead(text, text, text, text),
  public.request_booking(date, text, text, text, text, text, int, text, jsonb, bigint) to anon, authenticated;

do $$
declare t text;
begin
  -- Admins can do everything
  foreach t in array array['bookings', 'leads', 'slot_rates', 'date_rates', 'special_dates', 'billing_items', 'ads', 'gallery_photos', 'testimonials', 'site_settings'] loop
    execute format('drop policy if exists "admin full access" on public.%I', t);
    execute format('create policy "admin full access" on public.%I for all to authenticated
                    using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;

-- Visitors can read only what the website shows
drop policy if exists "public read" on public.slot_rates;
create policy "public read" on public.slot_rates for select to anon using (true);
drop policy if exists "public read" on public.billing_items;
create policy "public read" on public.billing_items for select to anon using (true);
drop policy if exists "public read" on public.site_settings;
create policy "public read" on public.site_settings for select to anon using (true);
drop policy if exists "public read" on public.gallery_photos;
create policy "public read" on public.gallery_photos for select to anon using (visible);
drop policy if exists "public read" on public.testimonials;
create policy "public read" on public.testimonials for select to anon using (visible);
drop policy if exists "public read" on public.ads;
create policy "public read" on public.ads for select to anon using (
  active
  and (starts_on is null or starts_on <= (now() at time zone 'Asia/Kolkata')::date)
  and (ends_on   is null or ends_on   >= (now() at time zone 'Asia/Kolkata')::date)
);

-- ------------------------------------------------------------ Cloudinary
-- The CLOUDINARY_URL holds a secret, so it is kept encrypted in Supabase Vault and
-- never sent to a browser. Admins get a signature for one upload or delete,
-- which Cloudinary accepts for an hour.
create extension if not exists pgcrypto with schema extensions;

drop function if exists public.set_cloudinary(text); -- replaced by: npm run cloudinary

-- Form fields for one signed upload, or for deleting `p_delete`. Null = not connected yet.
create or replace function public.cloudinary_sign(p_delete text default null)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare
  c text[];
  fields jsonb;
  to_sign text;
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
  select regexp_match(decrypted_secret, '^cloudinary://([0-9]+):([^@]+)@(.+)$') into c
    from vault.decrypted_secrets where name = 'cloudinary_url';
  if c is null then
    return null;
  end if;

  fields := jsonb_build_object('timestamp', floor(extract(epoch from now()))::bigint::text)
    || case when p_delete is null
         then jsonb_build_object('folder', 'sasa', 'allowed_formats', 'jpg,png,webp,mp4,mov,webm')
         else jsonb_build_object('public_id', p_delete, 'invalidate', 'true') end;
  -- Cloudinary's rule: sort the fields by name, join with &, add the secret, SHA-1
  select string_agg(key || '=' || value, '&' order by key collate "C") into to_sign from jsonb_each_text(fields);

  return jsonb_build_object(
    'cloud', c[3],
    'fields', fields || jsonb_build_object(
      'api_key', c[1],
      'signature', encode(extensions.digest(to_sign || c[2], 'sha1'), 'hex')
    )
  );
end $$;

revoke execute on function public.cloudinary_sign(text) from public, anon, authenticated;
grant execute on function public.cloudinary_sign(text) to authenticated;
