CREATE TABLE IF NOT EXISTS public.follows (
  follower_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, following_id),
  CONSTRAINT follows_not_self CHECK (follower_id <> following_id)
);

CREATE INDEX IF NOT EXISTS follows_follower_idx ON public.follows (follower_id);
CREATE INDEX IF NOT EXISTS follows_following_idx ON public.follows (following_id);

ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.follows TO anon, authenticated;
GRANT INSERT, DELETE ON public.follows TO authenticated;
GRANT ALL ON public.follows TO service_role;

DROP POLICY IF EXISTS "Anyone can read follows" ON public.follows;
CREATE POLICY "Anyone can read follows" ON public.follows FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Users insert own follow" ON public.follows;
CREATE POLICY "Users insert own follow" ON public.follows FOR INSERT TO authenticated WITH CHECK (follower_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users delete own follow" ON public.follows;
CREATE POLICY "Users delete own follow" ON public.follows FOR DELETE TO authenticated USING (follower_id = (select auth.uid()));

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS show_followers boolean NOT NULL DEFAULT true;
