create table users (
  id serial primary key,
  role text not null default 'student',
  first_name text not null,
  last_name text not null,
  email text unique not null,
  password_hash text not null,
  level text,
  marketing_opt_in boolean not null default false,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);
create table sessions (token text primary key, user_id int references users(id) on delete cascade, expires_at timestamptz not null);
create table packs (id serial primary key, student_id int, payment_intent text, lessons_left int not null default 10);
create table lessons (
  id serial primary key,
  student_id int,
  tutor_id int,
  pack_id int,
  starts_at timestamptz not null,
  payment_intent text,
  recording_key text,
  status text not null default 'booked'
);
create table messages (id serial primary key, lesson_id int, sender_id int references users(id) on delete cascade, body text not null, created_at timestamptz not null default now());
create table news (id serial primary key, subject text not null, body text not null);
