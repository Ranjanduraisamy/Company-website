# Switching on sign-in and quote requests

Until these steps are done, the sign-in and create-account forms are visible but sign nobody in, and the quote form works without a login and says nothing is sent.

1. Create a free project at https://supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. Emails for the verification code (needed before anyone can sign up):
   - Authentication → Emails → SMTP Settings: add your own email sending service (custom SMTP).
     Supabase's built-in mail only reaches your own team, and new free projects cannot edit its templates.
   - Authentication → Emails → Templates: in both **Confirm signup** and **Magic Link**, show the code with `{{ .Token }}`.
   - Authentication → Sign In / Providers → Email: keep email sign-in on, minimum password length 8.
4. Authentication → URL Configuration: set Site URL to your live website address.
5. Project Settings → API keys: copy the Project URL and the **publishable** key. Never use the secret key.
6. Vercel → project → Settings → Environment Variables, add for Production and Preview:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
7. Vercel → Deployments → Redeploy.

Quote requests appear in Supabase → Table Editor → `quote_requests`. No email alert is sent.
Forgot password: use **Create an account** with the same email; after the code, you set a new password.
