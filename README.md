# Wedding invitation

A single page wedding invitation built with Next.js and Supabase. The page includes the opening-seal animation, looping homecoming film, story clip, gallery and section imagery from the linked Ivory Heart Homecoming sample. The sample event details in `lib/invitation.ts` are placeholders to replace with your names, venue, schedule, RSVP deadline, guest limit and photos. Before publishing, replace sample media with your own or otherwise authorized media.

## Run locally

1. Install Node.js 20.9 or later.
2. Copy `.env.example` to `.env.local` and add the project URL and anon key from Supabase.
3. In Supabase SQL Editor, run `supabase/schema.sql`.
4. In Supabase Auth settings, disable public sign-ups, set the site URL and add `http://localhost:3000/admin` as a redirect URL. Invite your admin email from the Supabase dashboard.
5. Run `npm install`, then `npm run dev`.

The RSVP page writes through the public anon key; row-level security permits inserts while keeping submitted replies private. Only invited, authenticated users can read replies. Never expose a Supabase service-role key in this app.

## Customize

- Edit names, date, venue, schedule, dress code, story, RSVP deadline and guest limit in `lib/invitation.ts`.
- Replace the gallery and section images in `public/images/`; replace the opening, hero and story videos and looping music in `public/media/` with your own media, keeping the filenames or updating the paths in `components/invitation.tsx`. Background music starts when guests open the seal and can be toggled afterward.
- Keep the RSVP guest limit in `lib/invitation.ts` and `supabase/schema.sql` in sync.
- The event countdown and calendar file use the date’s explicit `+05:30` Sri Lanka offset.

## Deploy

Deploy to Vercel or another Next.js host, configure the two `NEXT_PUBLIC_SUPABASE_*` variables, and set the production domain as the Supabase Auth site URL and allowed redirect URL. Use HTTPS in production.
