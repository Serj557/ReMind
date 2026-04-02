-- MVP схема под: темы (подборки), уроки (теория), тесты (вопросы/варианты), попытки.

create extension if not exists "pgcrypto";

do $$ begin
  if not exists (select 1 from pg_type where typname = 'role') then
    create type role as enum ('ADMIN', 'STUDENT');
  end if;
  if not exists (select 1 from pg_type where typname = 'lesson_status') then
    create type lesson_status as enum ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');
  end if;
  if not exists (select 1 from pg_type where typname = 'attempt_status') then
    create type attempt_status as enum ('IN_PROGRESS', 'FINISHED');
  end if;
end $$;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role role not null default 'STUDENT',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  "order" int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists topics_order_idx on topics ("order");

create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references topics(id) on delete cascade,
  slug text not null,
  title text not null,
  content_md text not null,
  "order" int not null default 0,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (topic_id, slug)
);

create index if not exists lessons_topic_order_idx on lessons (topic_id, "order");

create table if not exists lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  lesson_id uuid not null references lessons(id) on delete cascade,
  status lesson_status not null default 'NOT_STARTED',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create index if not exists lesson_progress_lesson_idx on lesson_progress (lesson_id);

create table if not exists quizzes (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references topics(id) on delete cascade,
  title text not null,
  description text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists quizzes_topic_idx on quizzes (topic_id);

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references quizzes(id) on delete cascade,
  prompt text not null,
  "order" int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists questions_quiz_order_idx on questions (quiz_id, "order");

create table if not exists answer_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references questions(id) on delete cascade,
  text text not null,
  is_correct boolean not null default false,
  "order" int not null default 0
);

create index if not exists answer_options_question_order_idx on answer_options (question_id, "order");

create table if not exists attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  quiz_id uuid not null references quizzes(id) on delete cascade,
  status attempt_status not null default 'IN_PROGRESS',
  score int not null default 0,
  max_score int not null default 0,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists attempts_user_started_idx on attempts (user_id, started_at desc);
create index if not exists attempts_quiz_started_idx on attempts (quiz_id, started_at desc);

create table if not exists attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references attempts(id) on delete cascade,
  question_id uuid not null references questions(id) on delete restrict,
  answer_option_id uuid not null references answer_options(id) on delete restrict,
  unique (attempt_id, question_id)
);

create index if not exists attempt_answers_question_idx on attempt_answers (question_id);

