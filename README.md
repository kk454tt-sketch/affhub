# AffHub

1. Create a Supabase project, copy the URL, anon key and service role key into `.env.local`, add `ADMIN_EMAIL` and `ADMIN_PASSWORD`, and turn off public sign-ups (`Allow new users to sign up`) in Supabase Auth settings.
2. Open the Supabase SQL Editor, paste `supabase/migration.sql` and run it.
3. Run `npm run create-admin`.

Then deploy to Vercel with the same env vars (except the two `ADMIN_` variables and `SUPABASE_SERVICE_ROLE_KEY`).
