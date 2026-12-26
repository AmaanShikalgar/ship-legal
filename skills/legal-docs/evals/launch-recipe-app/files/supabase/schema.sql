create table profiles (
  id uuid primary key references auth.users,
  email text not null,
  display_name text,
  avatar_url text,
  dietary_notes text, -- allergies and conditions, e.g. "coeliac, diabetic"
  stripe_customer_id text,
  created_at timestamptz default now()
);

create table recipes (
  id uuid primary key,
  author uuid references profiles,
  title text,
  body text,
  photo_path text,
  is_public boolean default true
);

create table comments (
  id uuid primary key,
  recipe uuid references recipes,
  author uuid references profiles,
  body text
);
