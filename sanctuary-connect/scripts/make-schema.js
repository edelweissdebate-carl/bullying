// Generates supabase/schema.sql (tables + sample volunteer1..6 with password "1234").
// Run: node scripts/make-schema.js
const fs = require("fs");
const path = require("path");
const seed = require("../api/_lib/seed");

const q = (s) => (s == null ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const j = (o) => `${q(JSON.stringify(o))}::jsonb`;

const rows = seed().map((v) =>
  `(${q(v.id)}, ${q(v.username)}, ${q(v.name)}, ${q(v.grade)}, ${q(v.email)}, ${q(v.bio)}, ${j(v.topics)}, ${j(v.languages)}, ${j(v.days)}, ${j(v.times)}, ${q(v.color)}, true, ${q(v.password_hash)}, true)`
).join(",\n  ");

const sql = `-- Sanctuary Connect database. Paste this whole file into Supabase → SQL Editor → Run.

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
  ${rows}
on conflict (id) do nothing;
`;

fs.mkdirSync(path.join(__dirname, "..", "supabase"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "..", "supabase", "schema.sql"), sql);
console.log("Wrote supabase/schema.sql");
