-- DICETUBE Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Paste and run this script inside your Supabase Dashboard -> SQL Editor.

-- 1. User preferences (theme & language)
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'light' check (theme in ('light', 'dark')),
  lang text not null default 'th' check (lang in ('th', 'en', 'zh', 'ja', 'ko', 'id', 'vi', 'ms')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

create policy "Users can view own preferences"
  on public.user_preferences for select
  using (auth.uid() = user_id);

create policy "Users can insert own preferences"
  on public.user_preferences for insert
  with check (auth.uid() = user_id);

create policy "Users can update own preferences"
  on public.user_preferences for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. User library (Watch History, Watch Later, Like/Dislike)
create table if not exists public.user_library (
  user_id uuid not null references auth.users(id) on delete cascade,
  video_id text not null check (char_length(video_id) between 1 and 128),
  watched_at_ms bigint not null default 0 check (watched_at_ms >= 0),
  watch_later boolean not null default false,
  reaction text not null default 'none' check (reaction in ('none', 'liked', 'disliked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

create index if not exists idx_user_library_user_watched
  on public.user_library (user_id, watched_at_ms desc);

alter table public.user_library enable row level security;

create policy "Users can view own library"
  on public.user_library for select
  using (auth.uid() = user_id);

create policy "Users can insert own library entries"
  on public.user_library for insert
  with check (auth.uid() = user_id);

create policy "Users can update own library entries"
  on public.user_library for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own library entries"
  on public.user_library for delete
  using (auth.uid() = user_id);

-- 3. Video comments
create table if not exists public.video_comments (
  id text primary key check (char_length(id) between 1 and 128),
  video_id text not null check (char_length(video_id) between 1 and 128),
  author_uid uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 80),
  author_initials text not null check (char_length(author_initials) between 1 and 6),
  author_color text not null default '#7c3aed' check (author_color ~ '^#[0-9a-fA-F]{3,8}$'),
  text text not null check (char_length(text) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_video_comments_video_created
  on public.video_comments (video_id, created_at desc);

alter table public.video_comments enable row level security;

create policy "Anyone can read video comments"
  on public.video_comments for select
  using (true);

create policy "Authenticated users can insert own comments"
  on public.video_comments for insert
  with check (auth.uid() = author_uid);

create policy "Authors can update own comments"
  on public.video_comments for update
  using (auth.uid() = author_uid)
  with check (auth.uid() = author_uid);

create policy "Authors can delete own comments"
  on public.video_comments for delete
  using (auth.uid() = author_uid);

-- 4. Comment likes
create table if not exists public.comment_likes (
  comment_id text not null references public.video_comments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

alter table public.comment_likes enable row level security;

create policy "Anyone can read comment likes"
  on public.comment_likes for select
  using (true);

create policy "Authenticated users can insert own comment likes"
  on public.comment_likes for insert
  with check (auth.uid() = user_id);

create policy "Authenticated users can delete own comment likes"
  on public.comment_likes for delete
  using (auth.uid() = user_id);
