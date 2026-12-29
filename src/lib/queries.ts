import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

import { getFeed, getMutualActivities, getProfile, getShowReviews } from "./social.functions";
import {
  discoverShows,
  getPopularRandomShows,
  getShow,
  getTrendingShows,
  searchShows,
} from "./tmdb.functions";
import type { ShowSummary, TmdbError } from "./types";

export const feedOptions = () => queryOptions({ queryKey: ["feed"], queryFn: () => getFeed() });

export const mutualActivitiesOptions = (userId?: string) =>
  queryOptions({
    queryKey: ["mutual-activities", userId ?? "anon"],
    enabled: Boolean(userId),
    queryFn: async () => {
      if (typeof window === "undefined" || !userId) return [];
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) return [];
      return getMutualActivities({
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
    },
  });

export const trendingOptions = () =>
  queryOptions({
    queryKey: ["trending-shows"],
    queryFn: () => getTrendingShows(),
    staleTime: 10 * 60 * 1000,
  });

export const popularRandomOptions = () =>
  queryOptions({
    queryKey: ["popular-random"],
    queryFn: () => getPopularRandomShows(),
    staleTime: 0,
  });

export const showReviewsOptions = (tmdbId: number) =>
  queryOptions({
    queryKey: ["show-reviews", tmdbId],
    queryFn: () => getShowReviews({ data: { tmdbId } }),
  });

export const profileOptions = (username: string) =>
  queryOptions({
    queryKey: ["profile", username.toLowerCase()],
    queryFn: () => getProfile({ data: { username } }),
  });

export const showOptions = (id: number) =>
  queryOptions({
    queryKey: ["show", id],
    queryFn: () => getShow({ data: { id } }),
    staleTime: 10 * 60 * 1000,
  });

export const searchOptions = (q: string) =>
  queryOptions({
    queryKey: ["search", q],
    queryFn: async (): Promise<{ results: ShowSummary[]; error: TmdbError | null }> =>
      q.trim().length < 2 ? { results: [], error: null } : searchShows({ data: { q } }),
    staleTime: 5 * 60 * 1000,
  });

export const discoverOptions = (filter: string) =>
  queryOptions({
    queryKey: ["discover", filter],
    queryFn: () => discoverShows({ data: { filter } }),
    staleTime: 5 * 60 * 1000,
  });
