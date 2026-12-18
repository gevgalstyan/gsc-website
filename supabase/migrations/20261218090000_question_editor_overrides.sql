begin;

create table if not exists public.question_overrides (
  question_id text primary key,
  english_text text not null,
  russian_text text not null,
  published_english_text text,
  published_russian_text text,
  is_published boolean not null default false,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint question_overrides_id_length check (char_length(btrim(question_id)) between 1 and 120),
  constraint question_overrides_english_length check (char_length(btrim(english_text)) between 3 and 1000),
  constraint question_overrides_russian_length check (char_length(btrim(russian_text)) between 3 and 1200),
  constraint question_overrides_published_pair check (
    (published_english_text is null and published_russian_text is null)
    or (char_length(btrim(published_english_text)) between 3 and 1000 and char_length(btrim(published_russian_text)) between 3 and 1200)
  )
);

create index if not exists question_overrides_published_idx
  on public.question_overrides (is_published, question_id);

create or replace function app_private.set_question_override_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := pg_catalog.now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

create trigger question_overrides_updated_at
before insert or update on public.question_overrides
for each row execute function app_private.set_question_override_updated_at();

alter table public.question_overrides enable row level security;
drop policy if exists question_overrides_public_read on public.question_overrides;
create policy question_overrides_public_read on public.question_overrides
  for select to anon, authenticated using (is_published = true);
drop policy if exists question_overrides_admin_read on public.question_overrides;
create policy question_overrides_admin_read on public.question_overrides
  for select to authenticated using ((select app_private.is_admin()));
drop policy if exists question_overrides_admin_write on public.question_overrides;
create policy question_overrides_admin_write on public.question_overrides
  for all to authenticated using ((select app_private.is_admin()))
  with check ((select app_private.is_admin()));

grant select on table public.question_overrides to anon, authenticated;
grant insert, update on table public.question_overrides to authenticated;

commit;
