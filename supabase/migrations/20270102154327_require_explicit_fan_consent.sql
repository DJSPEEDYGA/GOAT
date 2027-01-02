-- A missing consent field must fail the existing INSERT check (consent IS TRUE).
-- This changes only the default for future inserts. Existing records are untouched.
alter table public.fans alter column consent set default false;
