-- Review only. Separate from the installer. Requires approved wording, retention,
-- provider review of Storage policies, and a coordinated client release.
begin;
create table app_private.photo_consent_events (
  event_id bigint generated always as identity primary key,
  member_id uuid not null references auth.users(id) on delete cascade,
  version text not null,
  granted boolean not null,
  recorded_at timestamptz not null default clock_timestamp()
);
alter table app_private.photo_consent_events enable row level security;
revoke all on app_private.photo_consent_events from public, anon, authenticated;

create function public.record_photo_consent(p_version text, p_granted boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or app_private.is_verified_member() is not true then
    raise insufficient_privilege;
  end if;
  if p_version is distinct from 'photo-draft-2026-12-15' or p_granted is null then
    raise invalid_parameter_value;
  end if;
  insert into app_private.photo_consent_events(member_id,version,granted)
  values(auth.uid(),p_version,p_granted);
end $$;
create index photo_consent_member_idx on app_private.photo_consent_events(member_id,event_id desc);
create function app_private.photo_upload_allowed()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select granted and version = 'photo-draft-2026-12-15'
     and recorded_at >= statement_timestamp() - interval '5 minutes'
    from app_private.photo_consent_events where member_id=auth.uid()
    order by event_id desc limit 1), false)
$$;
revoke all on function public.record_photo_consent(text,boolean), app_private.photo_upload_allowed() from public,anon;
grant execute on function public.record_photo_consent(text,boolean), app_private.photo_upload_allowed() to authenticated;
create policy photo_consent_insert on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'profile-avatars' or (select app_private.photo_upload_allowed()));
create policy photo_consent_update on storage.objects as restrictive for update to authenticated
  using (bucket_id <> 'profile-avatars' or (select app_private.photo_upload_allowed()))
  with check (bucket_id <> 'profile-avatars' or (select app_private.photo_upload_allowed()));
commit;
