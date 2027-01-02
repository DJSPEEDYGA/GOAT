-- Split administrator privileges by action so public-read and signup policies
-- do not overlap with broad administrator policies.

drop policy if exists "Admins manage fans" on public.fans;
drop policy if exists "Public can submit consented fan signup" on public.fans;

create policy "Anonymous can submit consented fan signup"
  on public.fans for insert to anon
  with check (consent is true);

create policy "Authenticated can submit consented fan signup"
  on public.fans for insert to authenticated
  with check (consent is true);

create policy "Admins read fans"
  on public.fans for select to authenticated
  using (public.is_goat_admin());

create policy "Admins update fans"
  on public.fans for update to authenticated
  using (public.is_goat_admin())
  with check (public.is_goat_admin());

create policy "Admins delete fans"
  on public.fans for delete to authenticated
  using (public.is_goat_admin());

drop policy if exists "Admins manage smart links" on public.smart_links;

create policy "Admins insert smart links"
  on public.smart_links for insert to authenticated
  with check (public.is_goat_admin());

create policy "Admins update smart links"
  on public.smart_links for update to authenticated
  using (public.is_goat_admin())
  with check (public.is_goat_admin());

create policy "Admins delete smart links"
  on public.smart_links for delete to authenticated
  using (public.is_goat_admin());
