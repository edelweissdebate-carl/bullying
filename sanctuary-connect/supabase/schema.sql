-- Sanctuary Connect database. Paste this whole file into Supabase → SQL Editor → Run.

create table if not exists volunteers (
  id text primary key,
  username text unique not null,
  name text not null,
  grade text,
  email text,
  bio text,
  topics jsonb not null default '[]',
  languages jsonb not null default '[]',
  days jsonb not null default '[]',
  times jsonb not null default '[]',
  color text default '#2F7F79',
  active boolean not null default true,
  password_hash text not null,
  must_change boolean not null default true,
  failed_count int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists bookings (
  ref text primary key,
  volunteer_id text not null,           -- 'counselor' for call-back requests
  date date,
  time text,
  learner_name text not null,
  grade_section text,
  contact jsonb not null,
  topic text,
  note text,
  status text not null default 'booked', -- booked | done | cancelled
  created_at timestamptz not null default now()
);

-- Two learners can never book the same volunteer slot.
create unique index if not exists one_booking_per_slot
  on bookings (volunteer_id, date, time)
  where status <> 'cancelled' and date is not null;

create table if not exists feedback (
  id bigint generated always as identity primary key,
  volunteer_id text,
  rating int not null,
  felt_safe text,
  comment text,
  created_at timestamptz not null default now()
);

-- Lock the tables: only the server (service key) can read them, never the public/anon key.
alter table volunteers enable row level security;
alter table bookings enable row level security;
alter table feedback enable row level security;

-- Sample volunteers: usernames volunteer1..volunteer6, starting password 1234.
-- Real emails/names are set afterwards on the Counselor page (/admin).
insert into volunteers (id, username, name, grade, email, bio, topics, languages, days, times, color, active, password_hash, must_change)
values
  ('v1', 'volunteer1', 'Volunteer Ana', 'Grade 12 · SHS', 'volunteer1@example.com', 'I love listening more than talking. Happy to sit with you through exam stress and school pressure.', '["stress","friends"]'::jsonb, '["English","Filipino","Bisaya"]'::jsonb, '[1,3,5]'::jsonb, '["3:00 PM","3:45 PM","4:30 PM"]'::jsonb, '#2F7F79', true, 'scrypt$1676c9f30b76a5a7639e927cf8ae0c65$51db8b6681300fd2c5c0aa73a432baf78e3a9a7185d166712a76669f4d402001', true),
  ('v2', 'volunteer2', 'Volunteer Miguel', 'Grade 11 · SHS', 'volunteer2@example.com', 'Been through feeling left out myself. I''ll never judge, and what you share stays between us.', '["friends","teasing","online"]'::jsonb, '["English","Bisaya"]'::jsonb, '[2,4]'::jsonb, '["12:30 PM","3:00 PM","3:45 PM"]'::jsonb, '#B9822B', true, 'scrypt$6c2af9d9d1e9784bdfaee5fa53f77bb3$916d64c6c5925e42195cbf780f94e2682566451c24b110b4147d97fcf323be8f', true),
  ('v3', 'volunteer3', 'Volunteer Bea', 'Grade 10 · JHS', 'volunteer3@example.com', 'Friendly ear for younger learners. Okay lang kung wala ka pang maisip na sabihin, we can start slow.', '["teasing","stress","family"]'::jsonb, '["Filipino","Bisaya"]'::jsonb, '[1,2,4]'::jsonb, '["12:30 PM","3:00 PM"]'::jsonb, '#7A5C9E', true, 'scrypt$8520def36b942a52b232137a07d074dd$c439be0ca728efdcf370bddd407d3fb5a2862543abff957e3e959748a86fa416', true),
  ('v4', 'volunteer4', 'Volunteer Joshua', 'Grade 12 · SHS', 'volunteer4@example.com', 'PFA-trained and calm under pressure. I can help you sort out what''s weighing on you.', '["stress","family","online"]'::jsonb, '["English","Filipino"]'::jsonb, '[1,2,3,4,5]'::jsonb, '["4:00 PM","4:45 PM"]'::jsonb, '#3C6FA8', true, 'scrypt$2e6a7a6ab5b87dd76cf0e8b0291958ef$775bb7c2f3af9b487da08d835af3fb0c02d0a59cd4772ed0f2c9df035257d987', true),
  ('v5', 'volunteer5', 'Volunteer Clarisse', 'Grade 9 · JHS', 'volunteer5@example.com', 'Sometimes it just helps to say it out loud. I''m here, no pressure, no judgment.', '["friends","teasing","stress"]'::jsonb, '["Filipino","Bisaya","English"]'::jsonb, '[3,5]'::jsonb, '["12:30 PM","1:15 PM","3:00 PM"]'::jsonb, '#C2566B', true, 'scrypt$22bd1e519f63db62e8d7381f75ea098b$fa59ca9b09b52f9d24e9fcd7669507b7637e308266b460f8e7d6ce92344b5753', true),
  ('v6', 'volunteer6', 'Volunteer Daniel', 'Grade 11 · SHS', 'volunteer6@example.com', 'I know how heavy online stuff can feel. We''ll take it one small step at a time.', '["online","teasing","friends"]'::jsonb, '["English","Filipino"]'::jsonb, '[2,3,5]'::jsonb, '["3:00 PM","3:45 PM","4:30 PM"]'::jsonb, '#4E8A4B', true, 'scrypt$dae6c8459667bb89303385c8b104473f$f30d17565b012f345c6f056efe88dccc8fc129ec30968772277f0816486e52bf', true)
on conflict (id) do nothing;
