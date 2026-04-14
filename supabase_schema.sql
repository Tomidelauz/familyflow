-- ================================================================
-- FamilyFlow — Schema de base de datos para Supabase
-- Correr esto en: Supabase Dashboard → SQL Editor → New Query
-- ================================================================

-- Tabla de perfiles (nombre de usuario visible)
create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text unique not null,
  display_name text not null,
  created_at timestamptz default now()
);

-- Tabla de gastos
create table if not exists expenses (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  amount numeric not null,
  category_id text not null,
  description text not null,
  date text not null,
  household text not null,
  member_id text not null,
  type text not null default 'variable',
  paid boolean default false,
  notes text,
  created_at timestamptz default now()
);

-- Tabla de gastos fijos
create table if not exists fixed_expenses (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  amount numeric not null,
  category_id text not null,
  household text not null,
  member_id text not null,
  due_day integer not null default 1,
  active boolean default true,
  notes text,
  created_at timestamptz default now()
);

-- Tabla de presupuestos (uno por mes por usuario)
create table if not exists budgets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  month_key text not null,
  total numeric not null default 0,
  by_category jsonb default '{}',
  by_household jsonb default '{}',
  unique(user_id, month_key)
);

-- Tabla de datos de miembros (JSON completo por usuario)
create table if not exists members_data (
  user_id uuid references auth.users(id) on delete cascade primary key,
  data jsonb not null default '[]',
  updated_at timestamptz default now()
);

-- Tabla de configuración del usuario
create table if not exists user_settings (
  user_id uuid references auth.users(id) on delete cascade primary key,
  currency text default 'ARS',
  currency_locale text default 'es-AR',
  theme text default 'dark',
  family_name text default 'Familia',
  account_type text,
  locations jsonb default '[]',
  updated_at timestamptz default now()
);

-- Tabla de historial de meses cerrados
create table if not exists month_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  month_key text not null,
  data jsonb not null,
  closed_at timestamptz default now(),
  unique(user_id, month_key)
);

-- ================================================================
-- Row Level Security (RLS) — cada usuario solo ve SUS datos
-- ================================================================

alter table profiles enable row level security;
alter table expenses enable row level security;
alter table fixed_expenses enable row level security;
alter table budgets enable row level security;
alter table members_data enable row level security;
alter table user_settings enable row level security;
alter table month_history enable row level security;

-- Políticas para profiles
create policy "Ver propio perfil" on profiles for all using (auth.uid() = id);

-- Políticas para expenses
create policy "Ver propios gastos" on expenses for all using (auth.uid() = user_id);

-- Políticas para fixed_expenses
create policy "Ver propios gastos fijos" on fixed_expenses for all using (auth.uid() = user_id);

-- Políticas para budgets
create policy "Ver propios presupuestos" on budgets for all using (auth.uid() = user_id);

-- Políticas para members_data
create policy "Ver propios miembros" on members_data for all using (auth.uid() = user_id);

-- Políticas para user_settings
create policy "Ver propias configuraciones" on user_settings for all using (auth.uid() = user_id);

-- Políticas para month_history
create policy "Ver propio historial" on month_history for all using (auth.uid() = user_id);
