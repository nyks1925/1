DROP POLICY "Anyone can read entries" ON public.entries;
DROP POLICY "Anyone can read profiles" ON public.profiles;

REVOKE SELECT ON public.entries FROM anon;
REVOKE SELECT ON public.profiles FROM anon;

CREATE POLICY "Users read own entries" ON public.entries
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT TO authenticated USING (id = (select auth.uid()));