# Switching on sign-in and quote requests

Until these steps are done, the sign-in and create-account forms are visible but sign nobody in, and the quote form works without a login and says nothing is sent.

1. Create a free project at https://supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. Authentication → Sign In / Providers → Email: turn **Confirm email** off.
   (With it on, Supabase's built-in mail only reaches your own team. To keep it on, set up custom SMTP first.)
4. Authentication → URL Configuration: set Site URL to your live website address.
5. Project Settings → API keys: copy the Project URL and the **publishable** key. Never use the secret key.
6. Vercel → project → Settings → Environment Variables, add for Production and Preview:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
7. Vercel → Deployments → Redeploy.

Quote requests appear in Supabase → Table Editor → `quote_requests`. No email alert is sent.
There is no "forgot password" page yet.
