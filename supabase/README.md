# Supabase

One table, `public.profiles` (user → category per year). Source of truth: [`profiles.sql`](./profiles.sql).

## Apply

Supabase dashboard → SQL Editor → paste `profiles.sql` → Run. Safe to re-run: the table is created once; trigger, policies, grants and functions are replaced.

## How it works

- `profiles(user_id, year, kontestis_id, category)`, one row per user per year.
- Insert only own row for the current year; no update/delete → category locked. Admins change it via SQL.
- `kontestis_id` set by trigger from `auth.identities` (`provider = 'custom:kontestis'`), client value ignored.
- Clients cannot read `profiles` at all (no SELECT policy/grant). Own category via `rpc('my_category', { p_year })`. A live rank list must join Kontestis results with categories server-side (service key, never in the browser) and return only ranked rows.
- Email, name, picture from Kontestis live in `auth.users` / `auth.identities` (private, never sent to other users).
- Security Advisor will warn about `my_category` (security definer, callable by authenticated). Expected: it only returns the caller's own row.

## Dashboard checklist

- [ ] Auth → Providers: custom OAuth2 `custom:kontestis` enabled (`pkce_enabled: false`); Email, Google and the rest disabled; signups through Kontestis only.
  - Token auth method `client_secret`, scopes empty, attribute mapping `{"full_name": "name", "avatar_url": "picture"}`.
  - Client ID `dosasce` (secret from Kontestis, never committed). Plain OAuth 2.0, no PKCE.
  - Authorization URL `https://kontestis.ac/oauth/authorize`, token URL `https://api.kontestis.ac/api/oauth/token`, userinfo URL `https://api.kontestis.ac/api/oauth/userinfo`.
  - Kontestis-side redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`.
- [ ] Auth → Sign In / Providers → **"Confirm email" OFF**. Kontestis userinfo has no `email_verified`, so with it ON every login fails with `provider_email_needs_verification`.
- [ ] "Allow new users to sign up" stays ON.
- [ ] Auth → URL Configuration: Site URL `https://dosasce.xfer.hr`; redirect URLs `https://dosasce.xfer.hr/auth/callback**`, `http://localhost:3000/**` (`**` needed: `redirectTo` carries `?next=`).
- [ ] Data API: exposed schemas `public` (+ `graphql_public`) only, never `private`.
- [ ] Frontend uses only the publishable (anon) key.
- [ ] Security Advisor + Performance Advisor: no new errors.

## Admin runbook (SQL Editor, runs as `postgres`)

Find a user:

```sql
select p.*, i.identity_data ->> 'email' as email
from public.profiles p
join auth.identities i on i.user_id = p.user_id and i.provider = 'custom:kontestis'
where p.kontestis_id = '<kontestis id>';
```

Change category:

```sql
update public.profiles set category = 'open'
where kontestis_id = '<kontestis id>' and year = 2026;
```

Add a profile manually (no JWT in the SQL editor, so pass `user_id`; `kontestis_id` is still filled by the trigger):

```sql
insert into public.profiles (user_id, year, kontestis_id, category)
values ('<auth user uuid>', 2026, '', 'skola');
```

Delete user / GDPR erasure (cascades to `profiles` and `auth.identities`; or Dashboard → Authentication → Users → Delete):

```sql
delete from auth.users
where id in (select user_id from public.profiles where kontestis_id = '<kontestis id>');
```

Afterwards also remove the person from any committed rank-list JSON snapshot if they ask.

Backup export (run, then "Export → CSV/JSON" in the result pane, or copy the single JSON cell):

```sql
select json_agg(p order by p.year, p.created_at)
from (select year, kontestis_id, category, created_at, user_id from public.profiles) p;
```
