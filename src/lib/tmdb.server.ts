import { z } from "zod";

import type { ShowDetails, ShowSummary, TmdbError, TrendingShow } from "./types";

type TmdbResult = { ok: true; data: unknown } | { ok: false; reason: TmdbError; message: string };

function sanitizeEnv(value: string | undefined): string | undefined {
  const cleaned = value?.trim().replace(/^['"]|['"]$/g, "");
  return cleaned ? cleaned : undefined;
}

function getTmdbApiKey(): string | undefined {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const procEnv = typeof process !== "undefined" ? process.env : undefined;
  return (
    sanitizeEnv(import.meta.env["VITE_TMDB_API_KEY"]) ||
    sanitizeEnv(import.meta.env["vite_tmdb_api_key"]) ||
    sanitizeEnv(metaEnv?.["VITE_TMDB_API_KEY"]) ||
    sanitizeEnv(metaEnv?.["vite_tmdb_api_key"]) ||
    sanitizeEnv(procEnv?.["VITE_TMDB_API_KEY"]) ||
    sanitizeEnv(procEnv?.["vite_tmdb_api_key"]) ||
    sanitizeEnv(procEnv?.["TMDB_API_KEY"])
  );
}

async function tmdb(path: string, params: Record<string, string> = {}): Promise<TmdbResult> {
  const key = getTmdbApiKey();
  if (!key) {
    return {
      ok: false,
      reason: "missing_key",
      message:
        "TMDB API anahtarı bulunamadı. Lütfen VITE_TMDB_API_KEY veya vite_tmdb_api_key ortam değişkenini ekleyip projeyi yeniden dağıt (redeploy) et.",
    };
  }

  const url = new URL(`https://api.themoviedb.org/3${path}`);
  url.searchParams.set("language", "tr-TR");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const headers: Record<string, string> = { accept: "application/json" };
  // TMDB issues two credentials: a v4 read token (a JWT) and a v3 API key.
  if (key.startsWith("eyJ")) headers["Authorization"] = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);

  try {
    const res = await fetch(url, { headers });
    if (!res.ok) {
      let apiDetail = "";
      try {
        const body = (await res.json()) as { status_message?: unknown };
        if (typeof body?.status_message === "string" && body.status_message.trim()) {
          apiDetail = `: ${body.status_message.trim()}`;
        }
      } catch {
        // ignore non-JSON error body
      }
      console.error(`[tmdb] ${path} failed with status ${res.status}${apiDetail}`);
      if (res.status === 404) {
        return {
          ok: false,
          reason: "not_found",
          message: `Aranan içerik TMDB'de bulunamadı (HTTP 404)${apiDetail}`,
        };
      }
      if (res.status === 401) {
        return {
          ok: false,
          reason: "unavailable",
          message: `TMDB API anahtarı geçersiz veya yetkisiz (HTTP 401)${apiDetail}`,
        };
      }
      if (res.status === 429) {
        return {
          ok: false,
          reason: "unavailable",
          message: "TMDB API istek limiti aşıldı (HTTP 429). Lütfen biraz sonra tekrar dene.",
        };
      }
      return {
        ok: false,
        reason: "unavailable",
        message: `TMDB API hatası (HTTP ${res.status})${apiDetail}`,
      };
    }
    return { ok: true, data: await res.json() };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error("[tmdb] request failed", error);
    return {
      ok: false,
      reason: "unavailable",
      message: `TMDB API isteği başarısız oldu: ${detail}`,
    };
  }
}

const summarySchema = z.object({
  id: z.number(),
  name: z.string().nullish(),
  original_name: z.string().nullish(),
  original_language: z.string().nullish(),
  origin_country: z.array(z.string()).nullish(),
  poster_path: z.string().nullish(),
  first_air_date: z.string().nullish(),
  vote_average: z.number().nullish(),
  overview: z.string().nullish(),
});

function isForeignShow(item: {
  original_language?: string | null | undefined;
  origin_country?: string[] | null | undefined;
}): boolean {
  if (item.original_language?.toLowerCase() === "tr") return false;
  if (item.origin_country?.some((c) => c.toUpperCase() === "TR")) return false;
  return true;
}

function yearOf(date: string | null | undefined): number | null {
  const y = Number((date ?? "").slice(0, 4));
  return Number.isInteger(y) && y > 1800 ? y : null;
}

function toSummary(raw: z.infer<typeof summarySchema>): ShowSummary {
  const name = raw.name || raw.original_name || "İsimsiz dizi";
  const originalName = raw.original_name && raw.original_name !== name ? raw.original_name : null;
  const voteAverage =
    typeof raw.vote_average === "number" && raw.vote_average > 0
      ? Number(raw.vote_average.toFixed(1))
      : null;
  return {
    id: raw.id,
    name,
    originalName,
    posterPath: raw.poster_path ?? null,
    year: yearOf(raw.first_air_date),
    voteAverage,
    overview: raw.overview ?? "",
  };
}

const POPULAR_CATALOG: ShowSummary[] = [
  {
    id: 95396,
    name: "Severance",
    posterPath: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
    year: 2022,
    overview: "Lumon Industries çalışanlarının iş ve özel anıları cerrahi olarak ayrılmıştır.",
  },
  {
    id: 136315,
    name: "The Bear",
    posterPath: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
    year: 2022,
    overview: "Genç bir şef, ailesinin sandviç dükkanını devralmak için Chicago'ya döner.",
  },
  {
    id: 70523,
    name: "Dark",
    posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    year: 2017,
    overview: "Kayıp bir çocuğun ardından dört ailenin nesiller arası gizemi gün yüzüne çıkar.",
  },
  {
    id: 126308,
    name: "Shōgun",
    posterPath: "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
    year: 2024,
    overview: "1600'lerin Japonya'sında güç savaşlarının ortasında kalan bir denizci.",
  },
  {
    id: 94605,
    name: "Arcane",
    posterPath: "/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg",
    year: 2021,
    overview:
      "Piltover ve Zaun şehirleri arasındaki gerilim iki kız kardeşi karşı karşıya getirir.",
  },
  {
    id: 100088,
    name: "The Last of Us",
    posterPath: "/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
    year: 2023,
    overview: "Yıkılmış bir dünyada hayatta kalmaya çalışan Joel ve Ellie'nin yolculuğu.",
  },
  {
    id: 1396,
    name: "Breaking Bad",
    posterPath: "/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
    year: 2008,
    overview: "Kimya öğretmeni Walter White'ın suç imparatorluğuna dönüşen hikâyesi.",
  },
  {
    id: 60059,
    name: "Better Call Saul",
    posterPath: "/fC2HDm5t0kHl7mTm7jxMR31b7by.jpg",
    year: 2015,
    overview: "Jimmy McGill'in Saul Goodman'a dönüşümünün çarpıcı öyküsü.",
  },
  {
    id: 46648,
    name: "True Detective",
    posterPath: "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
    year: 2014,
    overview: "Her sezon farklı dedektiflerin karanlık ve derin suç vakalarını çözüşü.",
  },
  {
    id: 67070,
    name: "Fleabag",
    posterPath: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg",
    year: 2016,
    overview: "Londra'da hayatını ve ilişkilerini toparlamaya çalışan keskin zekalı bir kadın.",
  },
  {
    id: 125988,
    name: "Silo",
    posterPath: "/r2QXomqKjkKHVtYGGtkf2l2Y7go.jpg",
    year: 2023,
    overview: "Zehirli bir gelecekte yerin yüzlerce kat altında yaşayan topluluğun sırları.",
  },
  {
    id: 66732,
    name: "Stranger Things",
    posterPath: "/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
    year: 2016,
    overview: "Hawkins kasabasında kaybolan bir çocuk ve ortaya çıkan doğaüstü güçler.",
  },
  {
    id: 87108,
    name: "Chernobyl",
    posterPath: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
    year: 2019,
    overview: "1986 Çernobil nükleer felaketinin ardından yaşanan gerçek olaylar.",
  },
  {
    id: 76331,
    name: "Succession",
    posterPath: "/7HW47XbkNQ5fiwQFYGWdw9gs144.jpg",
    year: 2018,
    overview: "Küresel medya imparatorluğu Roy ailesinin iktidar ve miras mücadelesi.",
  },
  {
    id: 67744,
    name: "Mindhunter",
    posterPath: "/fbKE87mojpIETWepSbD5Qt741fp.jpg",
    year: 2017,
    overview: "1970'lerin sonunda FBI ajanlarının seri katillerin zihnini çözümleme çabası.",
  },
  {
    id: 97546,
    name: "Ted Lasso",
    posterPath: "/5fhZdwP1DVJ0FyVH6vrFdHwpXIn.jpg",
    year: 2020,
    overview: "Amerikalı bir futbol koçunun İngiltere Premier Ligi'nde takım çalıştırma macerası.",
  },
  {
    id: 83867,
    name: "Andor",
    posterPath: "/59SVNwLfoMnZPPB6ukW6dlPxAdI.jpg",
    year: 2022,
    overview: "İsyanın yükseliş yıllarında Cassian Andor'un bir kahramana dönüşümü.",
  },
  {
    id: 1398,
    name: "The Sopranos",
    posterPath: "/rTc7ZXdroqjkKivFPvCPX0Ru7uw.jpg",
    year: 1999,
    overview: "New Jersey mafya patronu Tony Soprano'nun ailesi ve suç dünyası arasındaki dengesi.",
  },
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

export async function searchTmdbShows(
  q: string,
): Promise<{ results: ShowSummary[]; error: TmdbError | null; errorMessage: string | null }> {
  const res = await tmdb("/search/tv", { query: q, include_adult: "false", page: "1" });
  if (!res.ok) {
    return { results: [], error: res.reason, errorMessage: res.message };
  }
  const parsed = z.object({ results: z.array(summarySchema) }).safeParse(res.data);
  if (!parsed.success) {
    return {
      results: [],
      error: "unavailable",
      errorMessage: "TMDB arama yanıtı beklenmeyen biçimde geldi.",
    };
  }
  return { results: parsed.data.results.map(toSummary), error: null, errorMessage: null };
}

export async function discoverTmdbShows(
  query: Record<string, string>,
): Promise<{ results: ShowSummary[]; error: TmdbError | null; errorMessage: string | null }> {
  const res = await tmdb("/discover/tv", {
    include_adult: "false",
    sort_by: "popularity.desc",
    "vote_average.gte": "7",
    "vote_count.gte": "200",
    ...query,
  });
  if (!res.ok) {
    return { results: [], error: res.reason, errorMessage: res.message };
  }
  const parsed = z.object({ results: z.array(summarySchema) }).safeParse(res.data);
  if (!parsed.success) {
    return {
      results: [],
      error: "unavailable",
      errorMessage: "TMDB keşfet yanıtı beklenmeyen biçimde geldi.",
    };
  }
  return { results: parsed.data.results.map(toSummary), error: null, errorMessage: null };
}

export async function fetchPopularRandomShows(): Promise<{
  results: ShowSummary[];
  error: TmdbError | null;
  errorMessage: string | null;
}> {
  const randomPage = String(Math.floor(Math.random() * 5) + 1);
  const res = await tmdb("/tv/popular", { page: randomPage });
  if (!res.ok) {
    return { results: shuffleArray(POPULAR_CATALOG), error: res.reason, errorMessage: res.message };
  }
  const parsed = z.object({ results: z.array(summarySchema) }).safeParse(res.data);
  if (!parsed.success || parsed.data.results.length === 0) {
    return {
      results: shuffleArray(POPULAR_CATALOG),
      error: "unavailable",
      errorMessage: "TMDB popüler diziler yanıtı beklenmeyen biçimde geldi.",
    };
  }
  return {
    results: shuffleArray(parsed.data.results.map(toSummary)),
    error: null,
    errorMessage: null,
  };
}

const detailsSchema = summarySchema.extend({
  backdrop_path: z.string().nullish(),
  number_of_seasons: z.number().nullish(),
  episode_run_time: z.array(z.number()).nullish(),
  vote_average: z.number().nullish(),
  networks: z.array(z.object({ name: z.string() })).nullish(),
  genres: z.array(z.object({ name: z.string() })).nullish(),
});

const FALLBACK_TRENDING_SHOWS: TrendingShow[] = [
  {
    id: 95396,
    name: "Severance",
    posterPath: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
    year: 2022,
    overview: "Lumon Industries çalışanlarının iş ve özel anıları cerrahi olarak ayrılmıştır.",
    seasons: 2,
    episodeRuntime: 48,
    platform: "Apple TV+",
    voteAverage: 8.7,
  },
  {
    id: 136315,
    name: "The Bear",
    posterPath: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
    year: 2022,
    overview: "Genç bir şef, ailesinin sandviç dükkanını devralmak için Chicago'ya döner.",
    seasons: 3,
    episodeRuntime: 34,
    platform: "Disney+",
    voteAverage: 8.4,
  },
  {
    id: 70523,
    name: "Dark",
    posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    year: 2017,
    overview: "Kayıp bir çocuğun ardından dört ailenin nesiller arası gizemi gün yüzüne çıkar.",
    seasons: 3,
    episodeRuntime: 53,
    platform: "Netflix",
    voteAverage: 8.6,
  },
  {
    id: 126308,
    name: "Shōgun",
    posterPath: "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
    year: 2024,
    overview: "1600'lerin Japonya'sında güç savaşlarının ortasında kalan bir denizci.",
    seasons: 1,
    episodeRuntime: 60,
    platform: "Disney+",
    voteAverage: 8.5,
  },
  {
    id: 94605,
    name: "Arcane",
    posterPath: "/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg",
    year: 2021,
    overview:
      "Piltover ve Zaun şehirleri arasındaki gerilim iki kız kardeşi karşı karşıya getirir.",
    seasons: 2,
    episodeRuntime: 42,
    platform: "Netflix",
    voteAverage: 8.8,
  },
  {
    id: 100088,
    name: "The Last of Us",
    posterPath: "/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
    year: 2023,
    overview: "Yıkılmış bir dünyada hayatta kalmaya çalışan Joel ve Ellie'nin yolculuğu.",
    seasons: 2,
    episodeRuntime: 56,
    platform: "HBO",
    voteAverage: 8.6,
  },
  {
    id: 125988,
    name: "Silo",
    posterPath: "/r2QXomqKjkKHVtYGGtkf2l2Y7go.jpg",
    year: 2023,
    overview: "Zehirli bir gelecekte yerin yüzlerce kat altında yaşayan topluluğun sırları.",
    seasons: 2,
    episodeRuntime: 49,
    platform: "Apple TV+",
    voteAverage: 8.2,
  },
  {
    id: 76331,
    name: "Succession",
    posterPath: "/7HW47XbkNQ5fiwQFYGWdw9gs144.jpg",
    year: 2018,
    overview: "Küresel medya imparatorluğu Roy ailesinin iktidar ve miras mücadelesi.",
    seasons: 4,
    episodeRuntime: 60,
    platform: "HBO",
    voteAverage: 8.8,
  },
  {
    id: 83867,
    name: "Andor",
    posterPath: "/59SVNwLfoMnZPPB6ukW6dlPxAdI.jpg",
    year: 2022,
    overview: "İsyanın yükseliş yıllarında Cassian Andor'un bir kahramana dönüşümü.",
    seasons: 2,
    episodeRuntime: 45,
    platform: "Disney+",
    voteAverage: 8.4,
  },
  {
    id: 1396,
    name: "Breaking Bad",
    posterPath: "/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
    year: 2008,
    overview: "Kimya öğretmeni Walter White'ın suç imparatorluğuna dönüşen hikâyesi.",
    seasons: 5,
    episodeRuntime: 47,
    platform: "AMC",
    voteAverage: 8.9,
  },
  {
    id: 60059,
    name: "Better Call Saul",
    posterPath: "/fC2HDm5t0kHl7mTm7jxMR31b7by.jpg",
    year: 2015,
    overview: "Jimmy McGill'in Saul Goodman'a dönüşümünün çarpıcı öyküsü.",
    seasons: 6,
    episodeRuntime: 48,
    platform: "AMC",
    voteAverage: 8.7,
  },
  {
    id: 46648,
    name: "True Detective",
    posterPath: "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
    year: 2014,
    overview: "Her sezon farklı dedektiflerin karanlık ve derin suç vakalarını çözüşü.",
    seasons: 4,
    episodeRuntime: 58,
    platform: "HBO",
    voteAverage: 8.4,
  },
  {
    id: 87108,
    name: "Chernobyl",
    posterPath: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
    year: 2019,
    overview: "1986 Çernobil nükleer felaketinin ardından yaşanan gerçek olaylar.",
    seasons: 1,
    episodeRuntime: 64,
    platform: "HBO",
    voteAverage: 8.7,
  },
  {
    id: 67070,
    name: "Fleabag",
    posterPath: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg",
    year: 2016,
    overview: "Londra'da hayatını ve ilişkilerini toparlamaya çalışan keskin zekalı bir kadın.",
    seasons: 2,
    episodeRuntime: 27,
    platform: "Prime Video",
    voteAverage: 8.3,
  },
];

export async function fetchTrendingShows(): Promise<TrendingShow[]> {
  const res = await tmdb("/trending/tv/week", { page: "1" });
  if (!res.ok) return FALLBACK_TRENDING_SHOWS;
  const parsed = z.object({ results: z.array(summarySchema) }).safeParse(res.data);
  if (!parsed.success || parsed.data.results.length === 0) return FALLBACK_TRENDING_SHOWS;

  const foreignShows = parsed.data.results.filter(isForeignShow).slice(0, 14);
  if (foreignShows.length === 0) return FALLBACK_TRENDING_SHOWS;

  const enriched = await Promise.all(
    foreignShows.map(async (item) => {
      const detailRes = await tmdb(`/tv/${item.id}`);
      if (!detailRes.ok) {
        return {
          ...toSummary(item),
          seasons: 1,
          episodeRuntime: 45,
          platform: "Dijital Platform",
          voteAverage: 8.0,
        };
      }
      const d = detailsSchema.safeParse(detailRes.data);
      if (!d.success) {
        return {
          ...toSummary(item),
          seasons: 1,
          episodeRuntime: 45,
          platform: "Dijital Platform",
          voteAverage: 8.0,
        };
      }
      if (!isForeignShow(d.data)) return null;
      return {
        ...toSummary(d.data),
        seasons: d.data.number_of_seasons ?? 1,
        episodeRuntime: d.data.episode_run_time?.[0] ?? 45,
        platform: d.data.networks?.[0]?.name ?? "Dijital Platform",
        voteAverage: Number((d.data.vote_average ?? 8.0).toFixed(1)),
      };
    }),
  );

  const valid = enriched.filter((s): s is TrendingShow => s !== null);
  if (valid.length < 10) {
    const existingIds = new Set(valid.map((v) => v.id));
    for (const fb of FALLBACK_TRENDING_SHOWS) {
      if (!existingIds.has(fb.id)) valid.push(fb);
      if (valid.length >= 14) break;
    }
  }
  return valid;
}

export async function fetchTmdbShow(
  id: number,
): Promise<{ show: ShowDetails | null; error: TmdbError | null; errorMessage: string | null }> {
  const res = await tmdb(`/tv/${id}`);
  if (!res.ok) {
    if (res.reason === "missing_key") {
      const match = POPULAR_CATALOG.find((s) => s.id === id);
      if (match) {
        return {
          show: {
            ...match,
            backdropPath: null,
            seasons: 2,
            genres: ["Dram", "Bilim Kurgu"],
          },
          error: null,
          errorMessage: null,
        };
      }
    }
    return { show: null, error: res.reason, errorMessage: res.message };
  }
  const parsed = detailsSchema.safeParse(res.data);
  if (!parsed.success) {
    return {
      show: null,
      error: "unavailable",
      errorMessage: "TMDB dizi detayı beklenmeyen biçimde geldi.",
    };
  }
  return {
    show: {
      ...toSummary(parsed.data),
      backdropPath: parsed.data.backdrop_path ?? null,
      seasons: parsed.data.number_of_seasons ?? null,
      genres: (parsed.data.genres ?? []).map((g) => g.name),
    },
    error: null,
    errorMessage: null,
  };
}
