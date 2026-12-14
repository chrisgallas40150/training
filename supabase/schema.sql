-- =========================================================
-- Plateforme de séances : tables + règles d'accès (RLS)
-- À coller dans Supabase > SQL Editor, puis exécuter seed.sql
-- =========================================================

-- ---------- Profils ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  pseudo      text not null default 'Athlète' check (char_length(pseudo) between 1 and 30),
  materiel    text[] not null default '{}',
  created_at  timestamptz not null default now()
);

-- Crée le profil automatiquement à la création du compte
-- (chris.seances@example.com -> pseudo « Chris »)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, pseudo)
  values (new.id, left(coalesce(nullif(initcap(split_part(split_part(new.email, '@', 1), '.', 1)), ''), 'Athlète'), 30))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- Séances (base + créées par les utilisateurs) ----------
create table if not exists public.seances (
  id          text primary key default gen_random_uuid()::text,
  auteur_id   uuid references public.profiles(id) on delete set null,   -- null = séance de base
  titre       text not null check (char_length(titre) between 1 and 80),
  categorie   text not null check (categorie in ('hybride','hyrox','ppg','echauf','force')),
  contenu     jsonb not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists seances_updated on public.seances;
create trigger seances_updated before update on public.seances
  for each row execute procedure public.touch_updated_at();

-- ---------- Pouces (publics) ----------
create table if not exists public.pouces (
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  seance_id  text not null references public.seances(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, seance_id)
);

-- ---------- Favoris / cœurs (privés) ----------
create table if not exists public.favoris (
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  seance_id  text not null references public.seances(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, seance_id)
);

-- ---------- Historique (privé) ----------
create table if not exists public.historique (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  seance_id   text references public.seances(id) on delete set null,
  titre       text not null,
  variante    text,
  categorie   text,
  fait_le     timestamptz not null default now(),
  temps_ms    integer not null check (temps_ms >= 0),
  rpe         smallint check (rpe between 1 and 10),
  note        text check (char_length(note) <= 500),
  splits      jsonb
);
create index if not exists historique_user_date on public.historique (user_id, fait_le desc);

-- =========================================================
-- Accès à l'API (obligatoire sur les projets Supabase créés après le 30/05/2026 :
-- les nouvelles tables ne sont plus ouvertes à l'API automatiquement)
-- Les règles RLS ci-dessous limitent ensuite ce que chacun peut lire ou modifier.
-- =========================================================
grant usage on schema public to authenticated;
grant select                         on public.profiles   to authenticated;
grant update (materiel)              on public.profiles   to authenticated;
grant select, insert, update, delete on public.seances    to authenticated;
grant select, insert, delete         on public.pouces     to authenticated;
grant select, insert, delete         on public.favoris    to authenticated;
grant select, insert, update, delete on public.historique to authenticated;

-- =========================================================
-- Règles d'accès
-- =========================================================
alter table public.profiles   enable row level security;
alter table public.seances    enable row level security;
alter table public.pouces     enable row level security;
alter table public.favoris    enable row level security;
alter table public.historique enable row level security;

-- Profils : tout le monde (connecté) voit les pseudos ; chacun ne modifie que son matériel (le pseudo est verrouillé)
drop policy if exists "profils lisibles" on public.profiles;
create policy "profils lisibles" on public.profiles for select to authenticated using (true);
drop policy if exists "profil modifiable par soi" on public.profiles;
create policy "profil modifiable par soi" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Séances : visibles par tous, modifiables par leur auteur
drop policy if exists "seances lisibles" on public.seances;
create policy "seances lisibles" on public.seances for select to authenticated using (true);
drop policy if exists "seance creee par soi" on public.seances;
create policy "seance creee par soi" on public.seances for insert to authenticated
  with check (auteur_id = (select auth.uid()));
drop policy if exists "seance modifiee par auteur" on public.seances;
create policy "seance modifiee par auteur" on public.seances for update to authenticated
  using (auteur_id = (select auth.uid())) with check (auteur_id = (select auth.uid()));
drop policy if exists "seance supprimee par auteur" on public.seances;
create policy "seance supprimee par auteur" on public.seances for delete to authenticated
  using (auteur_id = (select auth.uid()));

-- Pouces : compteurs visibles par tous, chacun gère les siens
drop policy if exists "pouces lisibles" on public.pouces;
create policy "pouces lisibles" on public.pouces for select to authenticated using (true);
drop policy if exists "pouce ajoute par soi" on public.pouces;
create policy "pouce ajoute par soi" on public.pouces for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "pouce retire par soi" on public.pouces;
create policy "pouce retire par soi" on public.pouces for delete to authenticated
  using (user_id = (select auth.uid()));

-- Favoris : strictement privés
drop policy if exists "favoris prives" on public.favoris;
create policy "favoris prives" on public.favoris for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Historique : strictement privé
drop policy if exists "historique prive" on public.historique;
create policy "historique prive" on public.historique for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
