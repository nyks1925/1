import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { findFilter } from "./discover";
import {
  discoverTmdbShows,
  fetchPopularRandomShows,
  fetchTmdbShow,
  fetchTrendingShows,
  searchTmdbShows,
} from "./tmdb.server";

export const searchShows = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ q: z.string().trim().min(1).max(100) }).parse(d))
  .handler(async ({ data }) => searchTmdbShows(data.q));

export const discoverShows = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ filter: z.string().max(40) }).parse(d))
  .handler(async ({ data }) => {
    const filter = findFilter(data.filter);
    return filter ? discoverTmdbShows(filter.query) : { results: [], error: null };
  });

export const getPopularRandomShows = createServerFn({ method: "GET" }).handler(async () =>
  fetchPopularRandomShows(),
);

export const getShow = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.number().int().positive() }).parse(d))
  .handler(async ({ data }) => fetchTmdbShow(data.id));

export const getTrendingShows = createServerFn({ method: "GET" }).handler(async () =>
  fetchTrendingShows(),
);
