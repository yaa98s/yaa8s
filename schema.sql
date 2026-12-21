-- yaa8s Phase 1 starter schema
-- Safe to re-run: policies and trigger are recreated below.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'عضو yaa8s',
  country char(2) not null default 'IQ',
  bio text not null default '',
  wallpaper_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_created_idx on public.posts(created_at desc);
create index if not exists posts_user_created_idx on public.posts(user_id, created_at desc);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  title text,
  is_group boolean not null default false,
  created_by uuid not null references public.profiles(id) on delete cascade,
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
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id, created_at desc);

create table if not exists public.bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

-- Creates a profile automatically after a successful Auth signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, country)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', 'عضو yaa8s'),
    coalesce(new.raw_user_meta_data ->> 'country', 'IQ')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- SECURITY DEFINER avoids recursive RLS evaluation when checking group membership.
create or replace function public.is_group_member(target_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.group_members gm
    where gm.group_id = target_group_id and gm.user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_group_member(uuid) from public;
grant execute on function public.is_group_member(uuid) to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.bookmarks enable row level security;
alter table public.blocks enable row level security;

-- Drop named policies first so this script can be run more than once.
drop policy if exists "profiles readable" on public.profiles;
drop policy if exists "profile owner insert" on public.profiles;
drop policy if exists "profile owner update" on public.profiles;
drop policy if exists "posts readable" on public.posts;
drop policy if exists "post owner insert" on public.posts;
drop policy if exists "post owner update" on public.posts;
drop policy if exists "post owner delete" on public.posts;
drop policy if exists "groups readable" on public.groups;
drop policy if exists "group owner create" on public.groups;
drop policy if exists "group owner delete" on public.groups;
drop policy if exists "members visible to members" on public.group_members;
drop policy if exists "self join group" on public.group_members;
drop policy if exists "self leave group" on public.group_members;
drop policy if exists "conversation members visible" on public.conversation_members;
drop policy if exists "conversation creator" on public.conversations;
drop policy if exists "members can read conversations" on public.conversations;
drop policy if exists "member add self" on public.conversation_members;
drop policy if exists "member can read messages" on public.messages;
drop policy if exists "member send message" on public.messages;
drop policy if exists "bookmark own" on public.bookmarks;
drop policy if exists "block own" on public.blocks;

create policy "profiles readable" on public.profiles
for select using (true);
create policy "profile owner insert" on public.profiles
for insert with check ((select auth.uid()) = id);
create policy "profile owner update" on public.profiles
for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "posts readable" on public.posts
for select using (true);
create policy "post owner insert" on public.posts
for insert with check ((select auth.uid()) = user_id);
create policy "post owner update" on public.posts
for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "post owner delete" on public.posts
for delete using ((select auth.uid()) = user_id);

create policy "groups readable" on public.groups
for select using (true);
create policy "group owner create" on public.groups
for insert with check ((select auth.uid()) = owner_id);
create policy "group owner delete" on public.groups
for delete using ((select auth.uid()) = owner_id);
create policy "members visible to members" on public.group_members
for select using (user_id = (select auth.uid()) or public.is_group_member(group_id));
create policy "self join group" on public.group_members
for insert with check (user_id = (select auth.uid()));
create policy "self leave group" on public.group_members
for delete using (user_id = (select auth.uid()));

create policy "conversation members visible" on public.conversation_members
for select using (user_id = (select auth.uid()));
create policy "conversation creator" on public.conversations
for insert with check ((select auth.uid()) = created_by);
create policy "members can read conversations" on public.conversations
for select using (
  exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = id and cm.user_id = (select auth.uid())
  )
);
-- A user can add themselves only to a conversation they created; invitations need a trusted flow.
create policy "member add self" on public.conversation_members
for insert with check (
  user_id = (select auth.uid()) and exists (
    select 1 from public.conversations c
    where c.id = conversation_id and c.created_by = (select auth.uid())
  )
);
create policy "member can read messages" on public.messages
for select using (
  exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = messages.conversation_id and cm.user_id = (select auth.uid())
  )
);
create policy "member send message" on public.messages
for insert with check (
  sender_id = (select auth.uid()) and exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = messages.conversation_id and cm.user_id = (select auth.uid())
  )
);

create policy "bookmark own" on public.bookmarks
for all using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "block own" on public.blocks
for all using ((select auth.uid()) = blocker_id)
with check ((select auth.uid()) = blocker_id);

-- Realtime: enable public.messages in Supabase Dashboard > Database > Publications.
-- Storage: create a private bucket named user-media and add owner-folder policies before uploads.
