# Sign-in and quote requests (Neon)

Set up on Neon project `noisy-heart-96491566`, branch `production`: Neon Auth (email and password, email
verified by code), the Data API, and the table in `db/schema.sql`. No Vercel environment variables are needed.

## Where things are
- Accounts: Neon Console → Auth → Users.
- Quote requests: Neon Console → Tables → `quote_requests`. No email alert is sent.

## Before real customers use it
1. **Your own email sender.** Codes currently come from Neon's shared address (`auth@mail.myneon.app`), which
   is rate-limited and meant for testing. Add SMTP details under Neon Console → Auth → Email provider.
2. **Turn off "Allow Localhost"** in the Neon Auth settings, unless you develop on your own computer.
3. **A new website address** (custom domain or another preview branch) must be added under Auth → Domains,
   or sign-in is refused.

## How it behaves
- Create account: email → code → new password. Codes expire after a few minutes.
- Forgot password uses the same code steps and signs out other sessions.
- The preview and live sites share one database.
