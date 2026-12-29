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
import type { TmdbSearchResult } from "./types";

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
    queryFn: async (): Promise<TmdbSearchResult> => {
      try {
        return await getPopularRandomShows();
      } catch (err) {
        return {
          results: [],
          error: "unavailable",
          errorMessage:
            err instanceof Error
              ? `TMDB isteği başarısız oldu: ${err.message}`
              : "TMDB isteği sırasında beklenmeyen bir hata oluştu.",
        };
      }
    },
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
    queryFn: async (): Promise<TmdbSearchResult> => {
      if (q.trim().length < 2) return { results: [], error: null, errorMessage: null };
      try {
        return await searchShows({ data: { q } });
      } catch (err) {
        return {
          results: [],
          error: "unavailable",
          errorMessage:
            err instanceof Error
              ? `TMDB arama isteği başarısız oldu: ${err.message}`
              : "TMDB arama isteği sırasında beklenmeyen bir hata oluştu.",
        };
      }
    },
    staleTime: 5 * 60 * 1000,
  });

export const discoverOptions = (filter: string) =>
  queryOptions({
    queryKey: ["discover", filter],
    queryFn: async (): Promise<TmdbSearchResult> => {
      try {
        return await discoverShows({ data: { filter } });
      } catch (err) {
        return {
          results: [],
          error: "unavailable",
          errorMessage:
            err instanceof Error
              ? `TMDB keşfet isteği başarısız oldu: ${err.message}`
              : "TMDB keşfet isteği sırasında beklenmeyen bir hata oluştu.",
        };
      }
    },
    staleTime: 5 * 60 * 1000,
  });
