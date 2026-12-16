begin;

create table if not exists public.rsvps (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) between 2 and 120),
  attendance text not null check (attendance in ('accepted', 'declined')),
  guest_count integer not null check (guest_count between 0 and 4),
  created_at timestamptz not null default now(),
  constraint declined_has_no_guests check (attendance <> 'declined' or guest_count = 0),
  constraint accepted_has_guests check (attendance <> 'accepted' or guest_count >= 1)
);

alter table public.rsvps enable row level security;

grant insert (name, attendance, guest_count) on public.rsvps to anon, authenticated;

-- Public visitors may submit a reply, but cannot read, update, or delete replies.
drop policy if exists "Anyone can submit an RSVP" on public.rsvps;
create policy "Anyone can submit an RSVP"
  on public.rsvps for insert to anon, authenticated
  with check (
    char_length(trim(name)) between 2 and 120
    and ((attendance = 'accepted' and guest_count between 1 and 4)
      or (attendance = 'declined' and guest_count = 0))
  );

-- With public sign-ups disabled, only manually invited admin accounts can sign in.
drop policy if exists "Authenticated admins can view RSVPs" on public.rsvps;
create policy "Authenticated admins can view RSVPs"
  on public.rsvps for select to authenticated
  using (true);

commit;
