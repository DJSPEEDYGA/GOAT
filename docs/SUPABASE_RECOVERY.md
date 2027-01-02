# GOAT-Force Supabase recovery

Project reference: `xmvlnonsxmrpvlssjstl`

The [migration directory](../supabase/migrations/) contains the authoritative database schema history. Do not create production tables or policies from browser-embedded SQL or loose setup scripts.

## Current baseline

- PostgreSQL 17
- Nine application tables
- Row level security enabled on every application table
- Anonymous access limited to consented fan signup and public smart-link reads
- User data scoped to the signed-in user
- Owner and administrator access controlled by the Auth `app_metadata.role` claim
- Service processes must use the server-only service role and must never expose that role in browser code

## Fan signup

Pass `consent: true` only after the fan opts in. The third migration changes the default to false for new inserts. The existing row security check rejects false, null and omitted consent for public signups. No existing rows are modified. The client requests an empty success response because guests cannot read fan contact details.

## Required owner setup

Set the owner account Auth `app_metadata.role` to `owner` after the owner signs up. Regular users must not receive `owner` or `admin`.

## Deployment

1. Every schema change must be a new timestamped migration.
2. Pull requests must pass the Supabase validation workflow.
3. Test migrations before merging to `main`.
4. Production deployment from `main` must remain enabled in the Supabase GitHub integration.
5. Never commit `.env`, database passwords, service-role keys, JWT secrets, or vendor API tokens.

## Backup

The project is on the Free plan, so Supabase-managed downloadable backups are not available. The current database had no application rows, Auth users, Storage buckets, or Storage objects when this baseline was created. Before production data is accepted, enable a paid backup plan or configure an encrypted off-site CLI backup with separately protected GitHub secrets.
