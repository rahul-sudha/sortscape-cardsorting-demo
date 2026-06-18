-- Studies table
create table studies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  status text not null default 'draft' check (status in ('draft', 'active', 'inactive', 'complete')),
  sort_type text not null default 'closed',
  target_submissions integer not null default 30,
  welcome_title text,
  welcome_body text,
  welcome_closing text,
  instructions text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Questions table
create table questions (
  id uuid primary key default gen_random_uuid(),
  study_id uuid references studies(id) on delete cascade,
  order_index integer not null,
  question_text text not null,
  question_type text not null check (question_type in ('text', 'yes_no', 'dropdown')),
  is_required boolean default false,
  options jsonb,
  created_at timestamptz default now()
);

-- Cards table
create table cards (
  id uuid primary key default gen_random_uuid(),
  study_id uuid references studies(id) on delete cascade,
  label text not null,
  helper_text text,
  helper_display_mode text default 'caption' check (helper_display_mode in ('caption', 'tooltip')),
  created_at timestamptz default now()
);

-- Categories table
create table categories (
  id uuid primary key default gen_random_uuid(),
  study_id uuid references studies(id) on delete cascade,
  name text not null,
  description text,
  order_index integer not null,
  created_at timestamptz default now()
);

-- Submissions table
create table submissions (
  id uuid primary key default gen_random_uuid(),
  study_id uuid references studies(id) on delete cascade,
  participant_id text not null,
  status text not null default 'partial' check (status in ('complete', 'partial')),
  pre_study_answers jsonb,
  card_sort_result jsonb,
  post_sort_comment text,
  started_at timestamptz default now(),
  submitted_at timestamptz,
  time_taken_seconds integer
);

-- Service role grants (needed because we use the secret key for all server-side queries)
grant select on studies to service_role;
grant select, insert on questions to service_role;
grant select, insert on cards to service_role;
grant select, insert on categories to service_role;
grant select, insert on submissions to service_role;
