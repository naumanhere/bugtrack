# BugTrack AI authentication setup

The app uses Supabase Auth with the public publishable key and cookie sessions. It does not expose or require a service-role key. Signup saves the name and requested account type to Auth metadata; the existing Auth profile trigger creates the corresponding `public.profiles` row, while the role request migration copies metadata into `full_name` and `requested_role` without granting `role`.

## Configure Supabase

1. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` from the Supabase project API settings.
2. In **Authentication → Providers → Email**, disable **Confirm email** for this prototype. With confirmation disabled, signup returns an active session and the app sends the user straight to `/dashboard`.
3. In **Authentication → Settings**, enable public signups.
4. Set the Auth Site URL to the app origin and add exact redirect URLs for `/auth/callback` (for example `http://localhost:3000/auth/callback` and the production equivalent). Password recovery uses that callback with `type=recovery&next=/reset-password`.
5. Configure SMTP or a Supabase email provider if password recovery emails are needed.
6. Enable Google in Supabase only if Google sign-in is needed. Google accounts without an approved profile role go to `/account-pending`; OAuth cannot assign a role.

## Apply the database migration

Apply `supabase/migrations/20261205000000_role_requests.sql` using the Supabase CLI or SQL Editor only after confirming the live schema manually. There is no checked-in baseline schema in this repository, so this project cannot verify the existing objects. Confirm `public.profiles` has `id`, `role`, `full_name`, `avatar_url`, `created_at`, and `updated_at`; `id` is unique; RLS is enabled; `on_auth_user_created` invokes `handle_new_user()` exactly once; and that function creates a profile under `SECURITY DEFINER`. Inspect all existing profile triggers and ensure none can change role fields after `zzzz_profiles_enforce_role_approval` runs. Inspect policies and grants to confirm users can read their own profiles and update only permitted non-role fields. The migration adds `requested_role` and `approval_status`, forces newly created profiles to have a null approved role, copies the signup name and validated requested account type from Auth metadata, and rejects anonymous/authenticated changes to role request or approval fields. It does not create or replace the existing Auth user profile trigger, so confirm that trigger inserts one profile per new user and that `profiles.id` is unique.

Do not grant `authenticated` users unrestricted profile updates. Keep RLS enabled and retain a user profile read policy so users can read their own profile. The trigger is an additional guard, not a substitute for sound table policies. If the existing profile creation trigger is not `SECURITY DEFINER`, configure it so it can create the profile under the existing RLS rules.

## Approve a role for initial testing

Role approvals are performed only by an authorized operator in the Supabase SQL Editor. Verify the account identity and requested role in `public.profiles` first. Then run a one-row update, replacing both values with the intended account UUID and approved role:

```sql
update public.profiles
set role = 'tester', approval_status = 'approved', updated_at = now()
where id = 'AUTH_USER_UUID'
  and requested_role = 'tester'
  and role is null;
```

For a developer request, use `developer` in both role fields; administrator requests require explicit trusted operator review and must never be automatically approved. To reject a request, set `approval_status = 'rejected'` while leaving `role` null. Never expose an approval action to the requesting user. Allowed role values are `administrator`, `tester`, and `developer`.

## Authentication behavior

- Email/password signup stores full name and requested account type as Auth metadata. The database trigger copies only the name/request into the profile; approved `role` remains null.
- With email confirmation disabled, successful signup returns a session and immediately routes to `/dashboard`. Login also sends every authenticated user to `/dashboard`; role approval does not block access.
- `/dashboard` checks the session server-side and displays the profile name, email, requested account type, and approval status. `/proxy.ts` refreshes Supabase cookies. Callback destinations are fixed internal routes.
- Forgot/reset password and Google callback flows remain available. Google OAuth is implemented through Supabase and does not bypass approval.

## Checks

Run `npm run lint`, `npm run typecheck`, and `npm run build`. Live signup, verification email, recovery email, Google OAuth, and authorization checks need a configured Supabase project and test accounts; a local build alone cannot verify those flows.

## Manual auth verification checklist

After applying the migration and configuring Auth, use test accounts and verify each result:

1. Sign up with each account type. Each Auth user should receive exactly one profile row with matching `id`, the submitted `full_name`, selected `requested_role`, `role is null`, and `approval_status = 'pending'`.
2. With **Confirm email** disabled, signup should return a session and open `/dashboard` immediately. The page should show profile values and pending status; pending approval must not block access.
3. Log out, log back in, and confirm login returns to `/dashboard`. Visit `/dashboard` in a signed-out browser and confirm it redirects to login.
4. Attempt to update the caller's own `role`, `requested_role`, or `approval_status` through the Supabase client. The update should be denied by table grants/RLS or rejected by the profile trigger.
5. Request a password reset, use the emailed link, set a new password, and verify the old password fails while the new one works.
6. If Google is enabled, complete OAuth with a new account and confirm it reaches `/dashboard` without changing its trusted `role`.

Only the lint, TypeScript, and production build commands were run in this workspace. The live signup, profile creation, login, password recovery, and OAuth cases above remain to be tested against the configured Supabase project.
