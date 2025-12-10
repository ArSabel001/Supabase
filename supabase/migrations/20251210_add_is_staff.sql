alter table public.guests add column if not exists is_staff boolean not null default false;
