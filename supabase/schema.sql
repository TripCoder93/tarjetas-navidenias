-- ============================================================================
-- Esquema de Supabase para Tarjetas Navideñas con Código QR
-- Copia y pega este archivo completo en Supabase -> SQL Editor -> Run
-- ============================================================================

create extension if not exists pgcrypto;

-- Tabla principal de tarjetas navideñas
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  recipient_name text not null,
  title text not null default '¡Feliz Navidad!',
  message text not null,
  music_track text not null default 'noche-de-paz',
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tabla de fotos Polaroid (0 a 5 fotos flexibles por tarjeta)
create table if not exists public.card_photos (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.cards(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Índices para consultas rápidas por slug y orden de carrusel
create index if not exists idx_cards_slug on public.cards (slug);
create index if not exists idx_card_photos_card_order on public.card_photos (card_id, sort_order);

-- Trigger para actualizar updated_at automáticamente
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_cards_updated_at on public.cards;
create trigger set_cards_updated_at
before update on public.cards
for each row
execute function public.handle_updated_at();

-- ============================================================================
-- Seguridad (Row Level Security)
-- Mantiene privadas las tarjetas de tus familiares: nadie puede listar todas
-- las tarjetas ni escribir desde el navegador. Toda operación administrativa
-- y lectura por slug exacto se realiza desde el servidor Next.js con
-- SUPABASE_SERVICE_ROLE_KEY.
-- ============================================================================
alter table public.cards enable row level security;
alter table public.card_photos enable row level security;

-- ============================================================================
-- Bucket de Supabase Storage para las fotos Polaroid
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'card-photos',
  'card-photos',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Permitir lectura pública únicamente de los archivos dentro de card-photos
drop policy if exists "Lectura pública de fotos navideñas" on storage.objects;
create policy "Lectura pública de fotos navideñas"
on storage.objects
for select
to public
using (bucket_id = 'card-photos');
