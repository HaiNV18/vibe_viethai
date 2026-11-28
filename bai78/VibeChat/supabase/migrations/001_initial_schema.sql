-- ============================================================================
-- VibeChat — Initial Database Schema, RLS Policies, RPC & Storage Setup
-- ============================================================================
-- Chạy toàn bộ file này trong Supabase Dashboard -> SQL Editor.
-- Không tắt RLS. Mọi truy vấn từ trình duyệt đều dùng anon/publishable key.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text not null default 'Thành viên mới',
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint username_format check (
    username is null or username ~ '^[a-z0-9_]{3,24}$'
  ),
  constraint display_name_length check (
    char_length(trim(display_name)) between 1 and 60
  )
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'direct' check (type in ('direct')),
  direct_key text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  message_type text not null check (message_type in ('text', 'image', 'sticker')),
  content text,
  file_path text,
  sticker_id text,
  created_at timestamptz not null default now(),
  constraint message_payload_valid check (
    (
      message_type = 'text'
      and content is not null
      and char_length(trim(content)) between 1 and 2000
      and file_path is null
      and sticker_id is null
    )
    or
    (
      message_type = 'image'
      and file_path is not null
      and char_length(trim(file_path)) > 0
      and content is null
      and sticker_id is null
    )
    or
    (
      message_type = 'sticker'
      and sticker_id is not null
      and sticker_id ~ '^[a-z0-9_-]{2,40}$'
      and content is null
      and file_path is null
    )
  )
);

-- ----------------------------------------------------------------------------
-- 2. INDEXES
-- ----------------------------------------------------------------------------

create index if not exists messages_conversation_created_idx
  on public.messages (conversation_id, created_at desc);

create index if not exists conversation_members_user_idx
  on public.conversation_members (user_id);

create index if not exists profiles_username_pattern_idx
  on public.profiles (username text_pattern_ops);

-- ----------------------------------------------------------------------------
-- 3. TRIGGERS (updated_at & auto profile creation on auth.users insert)
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_display_name text;
  v_raw_username text;
  v_username text := null;
begin
  v_display_name := nullif(trim(coalesce(new.raw_user_meta_data->>'display_name', '')), '');
  if v_display_name is null then
    v_display_name := 'Thành viên mới';
  end if;
  v_display_name := left(v_display_name, 60);

  v_raw_username := lower(trim(coalesce(new.raw_user_meta_data->>'username', '')));
  if v_raw_username ~ '^[a-z0-9_]{3,24}$' then
    v_username := v_raw_username;
  end if;

  begin
    insert into public.profiles (id, username, display_name)
    values (new.id, v_username, v_display_name)
    on conflict (id) do nothing;
  exception
    when unique_violation then
      -- Nếu username đã tồn tại, vẫn tạo profile với username = null để user cập nhật sau
      insert into public.profiles (id, username, display_name)
      values (new.id, null, v_display_name)
      on conflict (id) do nothing;
  end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 4. SECURITY HELPER & DIRECT CONVERSATION RPC
-- ----------------------------------------------------------------------------

-- Helper kiểm tra tư cách thành viên mà không gây vòng lặp RLS trên conversation_members
create or replace function public.is_conversation_member(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.conversation_members cm
    where cm.conversation_id = p_conversation_id
      and cm.user_id = auth.uid()
  );
$$;

revoke all on function public.is_conversation_member(uuid) from public;
grant execute on function public.is_conversation_member(uuid) to authenticated;

-- RPC tạo hoặc mở cuộc trò chuyện 1-1 an toàn, không tạo bản ghi trùng
create or replace function public.get_or_create_direct_conversation(other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_current_user_id uuid := auth.uid();
  v_direct_key text;
  v_conversation_id uuid;
begin
  if v_current_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if other_user_id is null then
    raise exception 'Target user is required' using errcode = '22023';
  end if;

  if other_user_id = v_current_user_id then
    raise exception 'Cannot start a direct conversation with yourself' using errcode = '22023';
  end if;

  if not exists (select 1 from public.profiles where id = other_user_id) then
    raise exception 'Target user not found' using errcode = 'P0002';
  end if;

  -- Đảm bảo user hiện tại đã có row trong profiles
  insert into public.profiles (id)
  values (v_current_user_id)
  on conflict (id) do nothing;

  v_direct_key := least(v_current_user_id::text, other_user_id::text)
    || ':'
    || greatest(v_current_user_id::text, other_user_id::text);

  insert into public.conversations (type, direct_key)
  values ('direct', v_direct_key)
  on conflict (direct_key) do nothing;

  select id into v_conversation_id
  from public.conversations
  where direct_key = v_direct_key;

  insert into public.conversation_members (conversation_id, user_id)
  values
    (v_conversation_id, v_current_user_id),
    (v_conversation_id, other_user_id)
  on conflict (conversation_id, user_id) do nothing;

  return v_conversation_id;
end;
$$;

revoke all on function public.get_or_create_direct_conversation(uuid) from public;
grant execute on function public.get_or_create_direct_conversation(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;

-- profiles: chỉ authenticated đọc các trường công khai (không có email trong bảng)
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles
  for select
  to authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- conversations: chỉ thành viên được SELECT; tạo mới chỉ qua RPC security definer
drop policy if exists "conversations_select_member" on public.conversations;
create policy "conversations_select_member"
  on public.conversations
  for select
  to authenticated
  using (public.is_conversation_member(id));

-- conversation_members: chỉ thành viên cùng cuộc trò chuyện được SELECT; không cho client tự thêm mình
drop policy if exists "conversation_members_select_member" on public.conversation_members;
create policy "conversation_members_select_member"
  on public.conversation_members
  for select
  to authenticated
  using (public.is_conversation_member(conversation_id));

-- messages: chỉ thành viên đọc & gửi; sender_id bắt buộc là auth.uid(); tắt UPDATE/DELETE trong MVP
drop policy if exists "messages_select_member" on public.messages;
create policy "messages_select_member"
  on public.messages
  for select
  to authenticated
  using (public.is_conversation_member(conversation_id));

drop policy if exists "messages_insert_member" on public.messages;
create policy "messages_insert_member"
  on public.messages
  for insert
  to authenticated
  with check (
    sender_id = auth.uid()
    and public.is_conversation_member(conversation_id)
  );

-- ----------------------------------------------------------------------------
-- 6. REALTIME PUBLICATION
-- ----------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'conversation_members'
  ) then
    alter publication supabase_realtime add table public.conversation_members;
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- 7. STORAGE BUCKETS & POLICIES (PRIVATE)
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'chat-attachments',
  'chat-attachments',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  false,
  2097152, -- 2 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- chat-attachments: path dạng {conversation_id}/{random_uuid}.{ext}
drop policy if exists "chat_attachments_select_member" on storage.objects;
create policy "chat_attachments_select_member"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'chat-attachments'
    and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "chat_attachments_insert_member" on storage.objects;
create policy "chat_attachments_insert_member"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'chat-attachments'
    and owner = auth.uid()
    and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
  );

-- Cho phép chủ sở hữu xóa file vừa upload nếu bước insert message thất bại (orphan cleanup)
drop policy if exists "chat_attachments_delete_owner" on storage.objects;
create policy "chat_attachments_delete_owner"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'chat-attachments'
    and owner = auth.uid()
    and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
  );

-- avatars: path dạng {user_id}/{random_uuid}.{ext}
drop policy if exists "avatars_select_authenticated" on storage.objects;
create policy "avatars_select_authenticated"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'avatars');

drop policy if exists "avatars_insert_own" on storage.objects;
create policy "avatars_insert_own"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and owner = auth.uid()
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and owner = auth.uid()
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and owner = auth.uid()
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and owner = auth.uid()
    and (storage.foldername(name))[1] = auth.uid()::text
  );
