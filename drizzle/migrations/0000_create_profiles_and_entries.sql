CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_username_format CHECK (username ~ '^[a-z0-9_]{3,24}$')
);
GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read profiles" ON public.profiles FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tmdb_id integer NOT NULL,
  show_name text NOT NULL,
  poster_path text,
  first_air_year integer,
  status text NOT NULL DEFAULT 'watched',
  rating numeric(2,1),
  review text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT entries_user_show_unique UNIQUE (user_id, tmdb_id),
  CONSTRAINT entries_status_valid CHECK (status IN ('watched', 'watchlist')),
  CONSTRAINT entries_rating_valid CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5 AND rating * 2 = floor(rating * 2))),
  CONSTRAINT entries_review_length CHECK (review IS NULL OR char_length(review) <= 500),
  CONSTRAINT entries_rating_needs_watched CHECK (status = 'watched' OR (rating IS NULL AND review IS NULL))
);
CREATE INDEX entries_updated_at_idx ON public.entries (updated_at DESC, id);
CREATE INDEX entries_user_updated_idx ON public.entries (user_id, updated_at DESC);
CREATE INDEX entries_tmdb_updated_idx ON public.entries (tmdb_id, updated_at DESC);

GRANT SELECT ON public.entries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entries TO authenticated;
GRANT ALL ON public.entries TO service_role;
ALTER TABLE public.entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read entries" ON public.entries FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users insert own entries" ON public.entries FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users update own entries" ON public.entries FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users delete own entries" ON public.entries FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE FUNCTION public.set_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER entries_set_updated_at BEFORE UPDATE ON public.entries
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  base text;
  candidate text;
BEGIN
  base := lower(regexp_replace(coalesce(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1), ''), '[^a-zA-Z0-9_]', '', 'g'));
  IF char_length(base) < 3 THEN
    base := 'izleyici';
  END IF;
  base := left(base, 18);
  candidate := base;
  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE username = candidate) LOOP
    candidate := base || '_' || floor(random() * 90000 + 10000)::int::text;
  END LOOP;
  INSERT INTO public.profiles (id, username) VALUES (NEW.id, candidate);
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();