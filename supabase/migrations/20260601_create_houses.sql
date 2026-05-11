-- Migration to create houses and stats tables
-- Run with Supabase CLI: supabase db remote set && supabase db push

create table public.houses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price numeric not null,
  location text not null,
  images jsonb default '[]'::jsonb,
  views int default 0,
  created_at timestamp with time zone default now()
);

create table public.stats (
  id text primary key,
  count int default 0
);

-- RPC to increment view count for a house safely
create or replace function public.increment_house_view(p_id uuid)
returns void language plpgsql as $$
begin
  update public.houses set views = views + 1 where id = p_id;
end;
$$;
