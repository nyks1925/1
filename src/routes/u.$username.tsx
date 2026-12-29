import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate, notFound } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Clock,
  Film,
  ListVideo,
  Lock,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Poster } from "@/components/poster";
import { ProfileEditor } from "@/components/profile-editor";
import { RouteError, RouteNotFound, TmdbNotice } from "@/components/route-states";
import { Stars } from "@/components/stars";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import {
  EDITOR_DISPLAY_NAME,
  EDITOR_USERNAME,
  THEMATIC_LISTS,
  getEditorProfilePayload,
  getThematicList,
  isEditorUsername,
} from "@/lib/editorial-lists";
import { MAX_FAVORITES, addFavorite, removeFavorite, type FavoriteShow } from "@/lib/favorites";
import { profileOptions, searchOptions } from "@/lib/queries";
import type {
  ProfileEntry,
  ProfileListSummary,
  ProfilePayload,
  ShowSummary,
  UpNextShow,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type ProfileTab = "watching" | "watchlist" | "dropped" | "completed";

export const Route = createFileRoute("/u/$username")({
  validateSearch: (s: Record<string, unknown>): { tab?: ProfileTab; list?: string } => {
    const out: { tab?: ProfileTab; list?: string } = {};
    const t = s["tab"];
    if (t === "watching" || t === "watchlist" || t === "dropped" || t === "completed") {
      out.tab = t;
    }
    const l = s["list"];
    if (typeof l === "string" && l.trim().length > 0) {
      out.list = l.trim();
    }
    return out;
  },
  loader: async ({ context, params }) => {
    try {
      const profile = await context.queryClient.ensureQueryData(profileOptions(params.username));
      if (profile) {
        return { username: profile.username, displayName: profile.displayName };
      }
    } catch {
      // allow component to mount and run client-side lookup
    }
    return { username: params.username, displayName: params.username };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Profil — Dizilog" }, { name: "robots", content: "noindex" }] };
    }
    const label = loaderData.displayName
      ? `${loaderData.displayName} (@${loaderData.username})`
      : loaderData.username;
    const title = `${label} — Dizilog`;
    const description = `${label} adlı üyenin izlediği diziler, maraton istatistikleri ve izleme listesi.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: ProfilePage,
  errorComponent: RouteError,
  notFoundComponent: () => <RouteNotFound title="Böyle bir üye yok" />,
});

function InlineFavoritePicker({
  favorites,
  onPick,
}: {
  favorites: FavoriteShow[];
  onPick: (show: FavoriteShow) => void;
}) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");

  const search = useQuery({ ...searchOptions(query), enabled: query.length >= 2 });
  const results = (search.data?.results ?? [])
    .filter((r) => !favorites.some((f) => f.tmdbId === r.id))
    .slice(0, 5);

  return (
    <div className="mt-4">
      <Input
        type="search"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setQuery(e.target.value.trim());
        }}
        placeholder="Favorilere eklemek için dizi ara…"
        className="max-w-md border-white/10 bg-white/[0.04]"
      />
      {query.length >= 2 && (
        <div className="z-20 mt-2 max-w-md rounded-xl border border-white/10 bg-[#121622] shadow-xl">
          {search.isLoading ? (
            <p className="p-3 text-sm text-muted-foreground">Aranıyor…</p>
          ) : search.data?.error ? (
            <div className="p-2">
              <TmdbNotice error={search.data.error} message={search.data.errorMessage} compact />
            </div>
          ) : results.length === 0 ? (
            <p className="p-3 text-sm text-muted-foreground">Sonuç bulunamadı.</p>
          ) : (
            <ul className="max-h-56 overflow-y-auto">
              {results.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-white/[0.06]"
                    onClick={() => {
                      onPick({
                        tmdbId: r.id,
                        showName: r.name,
                        posterPath: r.posterPath,
                        year: r.year,
                      });
                      setText("");
                      setQuery("");
                    }}
                  >
                    <Poster
                      path={r.posterPath}
                      name={r.name}
                      size="w185"
                      className="w-8 shrink-0"
                    />
                    <span className="min-w-0 flex-1 truncate">{r.name}</span>
                    {r.year && <span className="shrink-0 text-muted-foreground">{r.year}</span>}
                    <Plus className="size-4 shrink-0 text-primary" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function InlineWatchlistSearch({
  existingIds,
  onAdd,
}: {
  existingIds: number[];
  onAdd: (show: ShowSummary) => void;
}) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");

  const search = useQuery({ ...searchOptions(query), enabled: query.length >= 2 });
  const results = (search.data?.results ?? [])
    .filter((r) => !existingIds.includes(r.id))
    .slice(0, 5);

  return (
    <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-sm font-bold text-white">İzleme Listesine Dizi Ekle</h3>
          <p className="text-xs text-slate-400">
            Listene dizi ekle, ardından tek tıkla bölüm takibine al.
          </p>
        </div>
        <div className="w-full sm:max-w-xs">
          <Input
            type="search"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setQuery(e.target.value.trim());
            }}
            placeholder="Dizi ara ve ekle…"
            className="h-9 border-white/10 bg-[#0B0E14]/60 text-sm"
          />
        </div>
      </div>

      {query.length >= 2 && (
        <div className="mt-3 rounded-xl border border-white/10 bg-[#121622] shadow-lg">
          {search.isLoading ? (
            <p className="p-3 text-xs text-muted-foreground">Aranıyor…</p>
          ) : search.data?.error ? (
            <div className="p-2">
              <TmdbNotice error={search.data.error} message={search.data.errorMessage} compact />
            </div>
          ) : results.length === 0 ? (
            <p className="p-3 text-xs text-muted-foreground">Sonuç bulunamadı.</p>
          ) : (
            <ul className="max-h-56 divide-y divide-white/5 overflow-y-auto">
              {results.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-white/[0.06]"
                    onClick={() => {
                      onAdd(r);
                      setText("");
                      setQuery("");
                    }}
                  >
                    <Poster
                      path={r.posterPath}
                      name={r.name}
                      size="w185"
                      className="w-8 shrink-0"
                    />
                    <span className="min-w-0 flex-1 truncate font-medium text-white">{r.name}</span>
                    {r.year && (
                      <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                        {r.year}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-md bg-violet-600/20 px-2 py-1 text-xs font-medium text-violet-300">
                      <Plus className="size-3.5" aria-hidden /> Listeye Ekle
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

const WATCHLIST_SHOW_META: Record<number, { seasons: number; episodesPerSeason: number }> = {
  94605: { seasons: 2, episodesPerSeason: 9 }, // Arcane
  83867: { seasons: 2, episodesPerSeason: 10 }, // Andor
  76331: { seasons: 4, episodesPerSeason: 10 }, // Succession
  87108: { seasons: 1, episodesPerSeason: 5 }, // Chernobyl
  95396: { seasons: 2, episodesPerSeason: 10 }, // Severance
  136315: { seasons: 3, episodesPerSeason: 10 }, // The Bear
  125988: { seasons: 2, episodesPerSeason: 10 }, // Silo
  70523: { seasons: 3, episodesPerSeason: 8 }, // Dark
  126308: { seasons: 1, episodesPerSeason: 10 }, // Shogun
  100088: { seasons: 2, episodesPerSeason: 9 }, // The Last of Us
  67070: { seasons: 2, episodesPerSeason: 6 }, // Fleabag
};

function WatchlistEpisodeBoxes({
  tmdbId,
  showName,
  completedEpisodes,
  onToggleEpisode,
}: {
  tmdbId: number;
  showName: string;
  completedEpisodes: Record<string, boolean>;
  onToggleEpisode: (season: number, episode: number, totalInSeason: number) => void;
}) {
  const meta = WATCHLIST_SHOW_META[tmdbId] ?? { seasons: 3, episodesPerSeason: 10 };
  const [selectedSeason, setSelectedSeason] = useState(1);

  const episodes = Array.from({ length: meta.episodesPerSeason }, (_, idx) => idx + 1);
  const doneCount = episodes.filter(
    (ep) => completedEpisodes[`${tmdbId}-s${selectedSeason}-e${ep}`],
  ).length;

  return (
    <div className="mt-3 rounded-xl border border-white/10 bg-[#0B0E14]/55 p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Sezon seçimi">
          {Array.from({ length: meta.seasons }, (_, idx) => idx + 1).map((sNum) => {
            const active = selectedSeason === sNum;
            return (
              <button
                key={sNum}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedSeason(sNum)}
                className={cn(
                  "rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors",
                  active
                    ? "bg-violet-600 text-white"
                    : "bg-white/[0.06] text-slate-400 hover:bg-white/[0.12] hover:text-white",
                )}
              >
                S{sNum}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
          {doneCount}/{meta.episodesPerSeason} bitti
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {episodes.map((ep) => {
          const isDone = Boolean(completedEpisodes[`${tmdbId}-s${selectedSeason}-e${ep}`]);
          return (
            <button
              key={ep}
              type="button"
              onClick={() => onToggleEpisode(selectedSeason, ep, meta.episodesPerSeason)}
              aria-pressed={isDone}
              aria-label={`${showName} Sezon ${selectedSeason} Bölüm ${ep} ${isDone ? "izlendi" : "izlenmedi"}`}
              title={`S${String(selectedSeason).padStart(2, "0")}E${String(ep).padStart(2, "0")}`}
              className={cn(
                "flex h-8 items-center justify-center gap-0.5 rounded-lg border font-mono text-xs font-semibold tabular-nums transition-all duration-150",
                isDone
                  ? "border-violet-400/70 bg-gradient-to-br from-violet-600/45 to-amber-500/25 text-white shadow-sm shadow-violet-950/50"
                  : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-violet-400/50 hover:text-white",
              )}
            >
              {isDone ? (
                <>
                  <Check className="size-3 text-amber-300" aria-hidden />
                  <span>{ep}</span>
                </>
              ) : (
                <span>{ep}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const SHOW_GENRE_MAP: Record<number, string[]> = {
  70523: ["Bilim Kurgu", "Gizem"], // Dark
  95396: ["Bilim Kurgu", "Gerilim"], // Severance
  125988: ["Bilim Kurgu", "Gizem"], // Silo
  1396: ["Suç", "Dram"], // Breaking Bad
  60059: ["Suç", "Dram"], // Better Call Saul
  46648: ["Suç", "Gizem"], // True Detective
  67744: ["Suç", "Gerilim"], // Mindhunter
  136315: ["Dram", "Komedi"], // The Bear
  67070: ["Komedi", "Dram"], // Fleabag
  97546: ["Komedi"], // Ted Lasso
  87108: ["Tarih", "Dram"], // Chernobyl
  126308: ["Tarih", "Dram"], // Shogun
  76331: ["Dram"], // Succession
  94605: ["Animasyon", "Bilim Kurgu"], // Arcane
  100088: ["Bilim Kurgu", "Dram"], // The Last of Us
  62560: ["Gerilim", "Dram"], // Mr. Robot
  66732: ["Bilim Kurgu", "Gizem"], // Stranger Things
  2316: ["Komedi"], // The Office
  48891: ["Komedi"], // Brooklyn Nine-Nine
  1398: ["Suç", "Dram"], // The Sopranos
  42009: ["Bilim Kurgu", "Gerilim"], // Black Mirror
};

function computeFavoriteGenre(shows: { tmdbId: number }[], fallback: string): string {
  const counts = new Map<string, number>();
  for (const s of shows) {
    const genres = SHOW_GENRE_MAP[s.tmdbId];
    if (!genres) continue;
    for (const g of genres) {
      counts.set(g, (counts.get(g) ?? 0) + 1);
    }
  }
  if (counts.size === 0) return fallback;
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([g]) => g);
  return top.join(" & ");
}

function buildInitialUpNextChecked(list: UpNextShow[]): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const show of list) {
    const seasonsMap = show.seasonEpisodes ?? { [show.season]: show.episode };
    for (const [sStr, epCount] of Object.entries(seasonsMap)) {
      const sNum = Number(sStr);
      for (let e = 1; e <= epCount; e++) {
        map[`${show.tmdbId}-s${sNum}-e${e}`] = true;
      }
    }
  }
  return map;
}

const BADGE_STYLES: Record<"indigo" | "amber" | "violet", string> = {
  indigo: "border-indigo-400/30 bg-indigo-500/15 text-indigo-200",
  amber: "border-amber-400/35 bg-amber-500/15 text-amber-200",
  violet: "border-violet-400/35 bg-violet-500/15 text-violet-200",
};

function formatEpisodeCode(season: number, episode: number) {
  return `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`;
}

function ProfilePage() {
  const { username } = Route.useParams();
  const { tab: searchTab, list: searchList } = Route.useSearch();
  const serverProfileQuery = useQuery(profileOptions(username));
  const { user, username: viewer } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    username.trim(),
  );

  // Client-side fallback: query Supabase directly with browser client (works even if server function has no service role key)
  const clientProfileQuery = useQuery({
    queryKey: ["client-profile-fallback", username.toLowerCase()],
    enabled: !serverProfileQuery.isLoading && !serverProfileQuery.data,
    queryFn: async () => {
      const clean = username.trim();
      if (isEditorUsername(clean)) {
        return getEditorProfilePayload();
      }
      let pData: {
        id: string;
        username: string;
        bio: string | null;
        avatar_path: string | null;
        created_at: string;
        show_followers?: boolean;
      } | null = null;

      // 1. Match by username (case-insensitive)
      const { data: byUname } = await supabase
        .from("profiles")
        .select("id, username, bio, avatar_path, created_at, show_followers")
        .ilike("username", clean)
        .maybeSingle();

      if (byUname) {
        pData = byUname;
      } else if (isUuid) {
        // 2. Match by id (UUID)
        const { data: byId } = await supabase
          .from("profiles")
          .select("id, username, bio, avatar_path, created_at, show_followers")
          .eq("id", clean)
          .maybeSingle();
        if (byId) pData = byId;
      }

      if (!pData) return null;

      const { data: entries } = await supabase
        .from("entries")
        .select(
          "id, tmdb_id, show_name, poster_path, first_air_year, status, rating, review, updated_at",
        )
        .eq("user_id", pData.id)
        .order("updated_at", { ascending: false })
        .limit(300);

      const { data: favorites } = await supabase
        .from("favorites")
        .select("tmdb_id, show_name, poster_path, first_air_year, position")
        .eq("user_id", pData.id)
        .order("position", { ascending: true });

      let avatarUrl: string | null = null;
      if (pData.avatar_path) {
        try {
          const signed = await supabase.storage
            .from("avatars")
            .createSignedUrl(pData.avatar_path, 86400);
          avatarUrl = signed.data?.signedUrl ?? null;
        } catch {
          // ignore
        }
      }

      const mappedEntries: ProfileEntry[] = (entries ?? []).map((e) => ({
        id: e.id,
        tmdbId: e.tmdb_id,
        showName: e.show_name,
        posterPath: e.poster_path,
        year: e.first_air_year,
        status: e.status === "watched" ? "watched" : "watchlist",
        rating: e.rating,
      }));

      const payload: ProfilePayload = {
        id: pData.id,
        username: pData.username,
        displayName: pData.username,
        bio: pData.bio,
        avatarUrl,
        joinedAt: pData.created_at,
        isDemo: false,
        isPrivate: false,
        showFollowers: pData.show_followers ?? true,
        followersCount: 0,
        followingCount: 0,
        isFollowing: false,
        followers: [],
        following: [],
        badges: [],
        stats: {
          watchTimePrimary: "0 saat",
          watchTimeSub: "0 bölüm",
          completedPrimary: String(mappedEntries.filter((e) => e.status === "watched").length),
          completedSub: "dizi bitirdi",
          favoriteGenre: "Henüz yok",
          topPlatform: "Dijital Platform",
          topPlatformShare: "0%",
        },
        upNext: [],
        dropped: [],
        lists: [],
        recentActivity: [],
        favorites: (favorites ?? []).map((f) => ({
          tmdbId: f.tmdb_id,
          showName: f.show_name,
          posterPath: f.poster_path,
          year: f.first_air_year,
        })),
        entries: mappedEntries,
      };
      return payload;
    },
    staleTime: 5 * 60 * 1000,
  });

  const profile: ProfilePayload | null = serverProfileQuery.data ?? clientProfileQuery.data ?? null;
  const isLoading =
    serverProfileQuery.isLoading || (!serverProfileQuery.data && clientProfileQuery.isLoading);

  // If visited via UUID, seamlessly canonicalize URL to username once known
  useEffect(() => {
    if (profile && isUuid && profile.username && profile.username !== username) {
      void navigate({
        to: "/u/$username",
        params: { username: profile.username },
        replace: true,
      });
    }
  }, [profile, isUuid, username, navigate]);

  // Smoothly scroll to the opened thematic list detail on the editor profile
  useEffect(() => {
    if (searchList && isEditorUsername(username) && typeof window !== "undefined") {
      const el = document.getElementById("thematic-detail-heading");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }, [searchList, username]);

  const [followModal, setFollowModal] = useState<"followers" | "following" | null>(null);
  const [localFollowing, setLocalFollowing] = useState<boolean | null>(null);
  const [upNextList, setUpNextList] = useState<UpNextShow[]>(profile?.upNext ?? []);
  const [upNextChecked, setUpNextChecked] = useState<Record<string, boolean>>(() =>
    buildInitialUpNextChecked(profile?.upNext ?? []),
  );
  const [localBio, setLocalBio] = useState<string>(profile?.bio ?? "");
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState("");
  const [localWatchlist, setLocalWatchlist] = useState<ProfileEntry[]>(
    (profile?.entries ?? []).filter((e) => e.status === "watchlist"),
  );
  const [localLists, setLocalLists] = useState<ProfileListSummary[]>(profile?.lists ?? []);
  const [creatingList, setCreatingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");
  const [newListDesc, setNewListDesc] = useState("");
  const [watchlistEpisodes, setWatchlistEpisodes] = useState<Record<string, boolean>>({});
  const [watchingQuery, setWatchingQuery] = useState("");

  useEffect(() => {
    if (!profile) return;
    const uname = profile.username.toLowerCase();
    setLocalFollowing(null);
    setEditingBio(false);

    const defaultWatchlist = profile.entries.filter((e) => e.status === "watchlist");
    if (typeof window !== "undefined") {
      try {
        const savedUpNext = localStorage.getItem(`dizilog-upnext-v2-${uname}`);
        if (savedUpNext) {
          const parsed = JSON.parse(savedUpNext) as UpNextShow[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setUpNextList(parsed);
          } else {
            setUpNextList(profile.upNext);
          }
        } else {
          setUpNextList(profile.upNext);
        }

        const savedBio = localStorage.getItem(`dizilog-bio-${uname}`);
        setLocalBio(savedBio !== null ? savedBio : (profile.bio ?? ""));

        const savedWatchlist = localStorage.getItem(`dizilog-watchlist-${uname}`);
        if (savedWatchlist) {
          const parsedW = JSON.parse(savedWatchlist) as ProfileEntry[];
          setLocalWatchlist(Array.isArray(parsedW) ? parsedW : defaultWatchlist);
        } else {
          setLocalWatchlist(defaultWatchlist);
        }

        if (isEditorUsername(profile.username)) {
          setLocalLists(profile.lists);
        } else {
          const savedLists = localStorage.getItem(`dizilog-lists-${uname}`);
          if (savedLists) {
            const parsedL = JSON.parse(savedLists) as ProfileListSummary[];
            setLocalLists(Array.isArray(parsedL) ? parsedL : profile.lists);
          } else {
            setLocalLists(profile.lists);
          }
        }

        const savedEps = localStorage.getItem(`dizilog-watchlist-eps-${uname}`);
        if (savedEps) {
          const parsedE = JSON.parse(savedEps) as Record<string, boolean>;
          setWatchlistEpisodes(parsedE && typeof parsedE === "object" ? parsedE : {});
        } else {
          setWatchlistEpisodes({});
        }

        const savedUpNextEps = localStorage.getItem(`dizilog-upnext-eps-${uname}`);
        if (savedUpNextEps) {
          const parsedU = JSON.parse(savedUpNextEps) as Record<string, boolean>;
          setUpNextChecked(
            parsedU && typeof parsedU === "object"
              ? parsedU
              : buildInitialUpNextChecked(profile.upNext),
          );
        } else {
          setUpNextChecked(buildInitialUpNextChecked(profile.upNext));
        }
      } catch {
        setUpNextList(profile.upNext);
        setLocalBio(profile.bio ?? "");
        setLocalWatchlist(defaultWatchlist);
        setLocalLists(profile.lists);
        setWatchlistEpisodes({});
        setUpNextChecked(buildInitialUpNextChecked(profile.upNext));
      }
    } else {
      setUpNextList(profile.upNext);
      setLocalBio(profile.bio ?? "");
      setLocalWatchlist(defaultWatchlist);
      setLocalLists(profile.lists);
      setWatchlistEpisodes({});
      setUpNextChecked(buildInitialUpNextChecked(profile.upNext));
    }
  }, [profile]);

  const watchingSearch = useQuery({
    ...searchOptions(watchingQuery.trim()),
    enabled: watchingQuery.trim().length >= 2,
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (!profile) return;
      if (profile.isDemo) {
        if (!user) {
          void navigate({ to: "/auth" });
          return;
        }
        setLocalFollowing((prev) => !(prev ?? profile.isFollowing));
        return;
      }
      if (!user) {
        void navigate({ to: "/auth" });
        return;
      }
      if (profile.isFollowing) {
        const { error } = await supabase
          .from("follows")
          .delete()
          .eq("follower_id", user.id)
          .eq("following_id", profile.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("follows")
          .insert({ follower_id: user.id, following_id: profile.id });
        if (error) throw error;
      }
    },
    onSuccess: async () => {
      if (!profile) return;
      if (!profile.isDemo) {
        await queryClient.invalidateQueries({
          queryKey: ["profile", profile.username.toLowerCase()],
        });
      }
      const nowFollowing = localFollowing ?? !profile.isFollowing;
      toast.success(nowFollowing ? "Takip ediliyor" : "Takipten çıkıldı");
    },
    onError: () => {
      toast.error("İşlem gerçekleştirilemedi");
    },
  });

  const updateFavoritesMutation = useMutation({
    mutationFn: async (updatedFavorites: FavoriteShow[]) => {
      if (!user) return;
      const rows = updatedFavorites.slice(0, MAX_FAVORITES).map((f, i) => ({
        user_id: user.id,
        position: i + 1,
        tmdb_id: f.tmdbId,
        show_name: f.showName,
        poster_path: f.posterPath,
        first_air_year: f.year,
      }));
      if (rows.length > 0) {
        const { error } = await supabase
          .from("favorites")
          .upsert(rows, { onConflict: "user_id,position" });
        if (error) throw error;
      }
      const { error: trimError } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .gt("position", rows.length);
      if (trimError) throw trimError;
    },
    onSuccess: async () => {
      if (!profile) return;
      await queryClient.invalidateQueries({
        queryKey: ["profile", profile.username.toLowerCase()],
      });
      toast.success("Favoriler güncellendi");
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!profile) return <RouteNotFound title="Böyle bir üye yok" />;

  if (profile.isPrivate) {
    return (
      <div className="min-h-[70vh] bg-[#0B0E14] px-4 py-16 text-foreground">
        <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center backdrop-blur-xl">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-500/15 text-violet-300">
            <Lock className="size-6" aria-hidden />
          </div>
          <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-wider text-amber-300">
            Gizli Profil
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">
            {profile.displayName ?? `@${profile.username}`}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Bu kullanıcının profili gizlidir. İzleme listeleri, takip ettiği diziler ve kişisel
            istatistikleri yalnızca kendisine açıktır.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="sm" className="bg-violet-600 text-white hover:bg-violet-500">
              <Link to="/feed">Sosyal Akışa Dön</Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="secondary"
              className="border border-white/10 bg-white/[0.05] text-white hover:bg-white/[0.1]"
            >
              <Link to="/">Anasayfaya Git</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const activeTab: ProfileTab = searchTab ?? "watching";
  const isEditorProfile = isEditorUsername(profile.username);
  const activeThematicList = isEditorProfile ? getThematicList(searchList) : null;
  const watched = profile.entries.filter((e) => e.status === "watched");
  const watchlist = localWatchlist;
  const isOwner = viewer !== null && viewer.toLowerCase() === profile.username.toLowerCase();
  const canEditShowcase = isOwner || (Boolean(profile.isDemo) && !isEditorProfile);
  const effectiveFollowing = localFollowing ?? profile.isFollowing;
  const dynamicFavoriteGenre = computeFavoriteGenre(
    [...upNextList, ...watched, ...profile.favorites],
    profile.stats.favoriteGenre,
  );

  const saveUpNext = (next: UpNextShow[]) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        `dizilog-upnext-v2-${profile.username.toLowerCase()}`,
        JSON.stringify(next),
      );
    }
  };

  const handleSaveBio = async () => {
    const trimmed = bioDraft.trim().slice(0, 300);
    setLocalBio(trimmed);
    setEditingBio(false);
    if (typeof window !== "undefined") {
      localStorage.setItem(`dizilog-bio-${profile.username.toLowerCase()}`, trimmed);
    }
    if (isOwner && user && !profile.isDemo) {
      await supabase
        .from("profiles")
        .update({ bio: trimmed || null } as never)
        .eq("id", user.id);
      await queryClient.invalidateQueries({
        queryKey: ["profile", profile.username.toLowerCase()],
      });
    }
    toast.success("Biyografi güncellendi");
  };

  const handleAddWatchlistShow = async (show: ShowSummary) => {
    if (watchlist.some((w) => w.tmdbId === show.id)) return;
    const newEntry: ProfileEntry = {
      id: `wl-${show.id}-${Date.now()}`,
      tmdbId: show.id,
      showName: show.name,
      posterPath: show.posterPath,
      year: show.year,
      status: "watchlist",
      rating: null,
    };
    const next = [newEntry, ...watchlist];
    setLocalWatchlist(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(
        `dizilog-watchlist-${profile.username.toLowerCase()}`,
        JSON.stringify(next),
      );
    }
    if (isOwner && user && !profile.isDemo) {
      await supabase.from("entries").upsert(
        {
          user_id: user.id,
          tmdb_id: show.id,
          show_name: show.name,
          poster_path: show.posterPath,
          first_air_year: show.year,
          status: "watchlist",
        },
        { onConflict: "user_id,tmdb_id" },
      );
    }
    toast.success(`${show.name} izleme listene eklendi`);
  };

  const handleRemoveFromWatchlist = async (tmdbId: number) => {
    const next = watchlist.filter((w) => w.tmdbId !== tmdbId);
    setLocalWatchlist(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(
        `dizilog-watchlist-${profile.username.toLowerCase()}`,
        JSON.stringify(next),
      );
    }
    if (isOwner && user && !profile.isDemo) {
      await supabase.from("entries").delete().eq("user_id", user.id).eq("tmdb_id", tmdbId);
    }
    toast.success("İzleme listesinden çıkarıldı");
  };

  const handleTrackFromWatchlist = (entry: ProfileEntry) => {
    if (upNextList.some((u) => u.tmdbId === entry.tmdbId)) {
      toast.info(`${entry.showName} zaten bölüm takibinde.`);
      return;
    }
    const newTracked: UpNextShow = {
      tmdbId: entry.tmdbId,
      showName: entry.showName,
      posterPath: entry.posterPath,
      season: 1,
      totalSeasons: 3,
      episode: 1,
      totalEpisodes: 10,
      seasonEpisodes: { 1: 1 },
      platform: "Takip Listesi",
    };
    const next = [newTracked, ...upNextList];
    setUpNextList(next);
    saveUpNext(next);
    toast.success(
      `${entry.showName} bölüm takibine eklendi! Yukarıdan ilerlemeni işaretleyebilirsin.`,
    );
  };

  const handleCreateCustomList = () => {
    const title = newListTitle.trim();
    if (title.length < 2) {
      toast.error("Lütfen liste için bir ad yaz.");
      return;
    }
    const created: ProfileListSummary = {
      id: `custom-${Date.now()}`,
      title,
      description: newListDesc.trim() || "Kişisel izleme listesi",
      filter: "surukle",
      count: Math.max(1, watchlist.length),
      posters: watchlist
        .slice(0, 4)
        .map((w) => w.posterPath ?? "")
        .filter(Boolean),
    };
    if (created.posters.length === 0) {
      created.posters = [
        "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
        "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
        "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
        "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
      ];
    }
    const next = [created, ...localLists];
    setLocalLists(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(`dizilog-lists-${profile.username.toLowerCase()}`, JSON.stringify(next));
    }
    setNewListTitle("");
    setNewListDesc("");
    setCreatingList(false);
    toast.success(`"${title}" listesi oluşturuldu`);
  };

  const handleToggleUpNextEpisode = (show: UpNextShow, seasonNum: number, epNum: number) => {
    const key = `${show.tmdbId}-s${seasonNum}-e${epNum}`;
    setUpNextChecked((prev) => {
      const nextVal = !prev[key];
      const next = { ...prev, [key]: nextVal };
      if (typeof window !== "undefined") {
        localStorage.setItem(
          `dizilog-upnext-eps-${profile.username.toLowerCase()}`,
          JSON.stringify(next),
        );
      }
      const totalDone = Array.from({ length: show.totalEpisodes }, (_, idx) => idx + 1).filter(
        (n) => next[`${show.tmdbId}-s${seasonNum}-e${n}`],
      ).length;
      if (nextVal && totalDone >= show.totalEpisodes) {
        toast.success(`${show.showName} — ${seasonNum}. Sezon Tamamlandı 🎉`);
      } else if (nextVal) {
        toast.success(`${show.showName} S${seasonNum}E${epNum} izlendi!`);
      }
      return next;
    });
  };

  const handleAddWatchingShow = (show: ShowSummary) => {
    if (upNextList.some((u) => u.tmdbId === show.id)) {
      toast.info(`${show.name} zaten izlediklerin arasında.`);
      return;
    }
    const meta = WATCHLIST_SHOW_META[show.id] ?? { seasons: 3, episodesPerSeason: 10 };
    const newTracked: UpNextShow = {
      tmdbId: show.id,
      showName: show.name,
      posterPath: show.posterPath,
      season: 1,
      totalSeasons: meta.seasons,
      episode: 1,
      totalEpisodes: meta.episodesPerSeason,
      seasonEpisodes: { 1: 0 },
      platform: "Takip Listesi",
    };
    const next = [newTracked, ...upNextList];
    setUpNextList(next);
    saveUpNext(next);
    setWatchingQuery("");
    toast.success(`${show.name} Şu An İzlenenlere eklendi!`);
  };

  const handleRemoveWatchingShow = (tmdbId: number) => {
    const next = upNextList.filter((u) => u.tmdbId !== tmdbId);
    setUpNextList(next);
    saveUpNext(next);
    toast.success("Devam edenlerden çıkarıldı");
  };

  const handleSeasonChange = (tmdbId: number, newSeason: number) => {
    setUpNextList((prev) => {
      const next = prev.map((show) => {
        if (show.tmdbId !== tmdbId) return show;
        const savedEp = show.seasonEpisodes?.[newSeason] ?? 1;
        return {
          ...show,
          season: newSeason,
          episode: savedEp,
        };
      });
      saveUpNext(next);
      return next;
    });
  };

  const tabClass = (active: boolean) =>
    cn(
      "-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3.5 text-sm font-semibold transition-colors",
      active
        ? "border-violet-400 text-white"
        : "border-transparent text-slate-400 hover:text-slate-200",
    );

  return (
    <div className="min-h-screen bg-[#0B0E14] pb-16 text-foreground">
      <div className="mx-auto max-w-6xl space-y-10 px-4 pt-8 sm:pt-10">
        {/* 1. PROFİL ÜST KARTI VE ROZETLER */}
        <header className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl sm:p-8">
          <div className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-violet-600/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-amber-500/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="shrink-0">
              <UserAvatar
                username={profile.displayName ?? profile.username}
                url={profile.avatarUrl}
                priority
                className="size-24 border-2 border-violet-400/40 bg-gradient-to-br from-violet-600/30 to-amber-500/20 font-display text-4xl text-white shadow-lg shadow-violet-950/50"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      {profile.displayName ?? profile.username}
                    </h1>
                    <span className="font-mono text-sm text-violet-300">@{profile.username}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {!isOwner && (
                    <Button
                      variant={effectiveFollowing ? "secondary" : "default"}
                      size="sm"
                      disabled={followMutation.isPending}
                      className={
                        effectiveFollowing
                          ? "border border-white/15 bg-white/10 text-white hover:bg-white/15"
                          : "bg-violet-600 text-white hover:bg-violet-500"
                      }
                      onClick={() => {
                        if (!user) {
                          void navigate({ to: "/auth" });
                          return;
                        }
                        followMutation.mutate();
                      }}
                    >
                      {effectiveFollowing ? "Takip Ediliyor" : "Takip Et"}
                    </Button>
                  )}
                  {isOwner && (
                    <ProfileEditor
                      username={profile.username}
                      bio={profile.bio}
                      avatarUrl={profile.avatarUrl}
                      favorites={profile.favorites}
                      showFollowers={profile.showFollowers}
                    />
                  )}
                </div>
              </div>

              {editingBio ? (
                <div className="mt-3 max-w-xl space-y-2">
                  <Textarea
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    maxLength={300}
                    rows={3}
                    placeholder="Kendinden, favori türlerinden ve izleme alışkanlıklarından bahset…"
                    className="border-white/15 bg-[#0B0E14]/70 text-sm text-white"
                  />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {bioDraft.length}/300
                    </span>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingBio(false)}
                      >
                        Vazgeç
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => void handleSaveBio()}
                        className="bg-violet-600 text-white hover:bg-violet-500"
                      >
                        Biyografiyi Kaydet
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap items-start gap-3">
                  {localBio ? (
                    <p className="max-w-2xl whitespace-pre-line break-words text-sm leading-relaxed text-slate-300 sm:text-base">
                      {localBio}
                    </p>
                  ) : canEditShowcase ? (
                    <p className="text-sm italic text-slate-500">Henüz biyografi eklenmemiş.</p>
                  ) : null}
                  {canEditShowcase && (
                    <button
                      type="button"
                      onClick={() => {
                        setBioDraft(localBio);
                        setEditingBio(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-violet-400/40 hover:text-white"
                    >
                      <Pencil className="size-3" aria-hidden />
                      {localBio ? "Biyografiyi Düzenle" : "Biyografi Ekle"}
                    </button>
                  )}
                </div>
              )}

              {/* Dinamik Favori Tür — Sadece biyografinin altında */}
              <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-400 sm:text-sm">
                <Sparkles className="size-3.5 shrink-0 text-amber-400" aria-hidden />
                <span>
                  Favori Tür:{" "}
                  <strong className="font-semibold text-amber-200">{dynamicFavoriteGenre}</strong>
                </span>
              </div>

              {/* İzleyici Karakteri Rozetleri (Pill Badges) */}
              {profile.badges.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {profile.badges.map((badge) => (
                    <span
                      key={badge.id}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-md",
                        BADGE_STYLES[badge.tone],
                      )}
                    >
                      <span aria-hidden>{badge.emoji}</span>
                      <span>{badge.label}</span>
                    </span>
                  ))}
                </div>
              )}

              {/* Takipçi ve Özet Satırı */}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-4 text-xs text-slate-400 sm:text-sm">
                <span>
                  <strong className="font-mono text-white tabular-nums">
                    {profile.stats.completedPrimary}
                  </strong>{" "}
                  tamamlandı
                </span>
                <span aria-hidden>·</span>
                <span>
                  <strong className="font-mono text-white tabular-nums">{watchlist.length}</strong>{" "}
                  izleme listesinde
                </span>
                {(profile.showFollowers || isOwner) && (
                  <>
                    <span aria-hidden>·</span>
                    <button
                      type="button"
                      className="transition-colors hover:text-white hover:underline"
                      onClick={() => setFollowModal("followers")}
                    >
                      <strong className="font-mono text-white tabular-nums">
                        {profile.followersCount}
                      </strong>{" "}
                      takipçi
                    </button>
                    <span aria-hidden>·</span>
                    <button
                      type="button"
                      className="transition-colors hover:text-white hover:underline"
                      onClick={() => setFollowModal("following")}
                    >
                      <strong className="font-mono text-white tabular-nums">
                        {profile.followingCount}
                      </strong>{" "}
                      takip edilen
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* DİZİLOG EDİTÖR — SEÇİLİ TEMATİK LİSTE DETAYI VE TÜM TEMATİK LİSTELER */}
        {isEditorProfile && activeThematicList && (
          <section
            aria-labelledby="thematic-detail-heading"
            className="rounded-2xl border border-violet-400/35 bg-gradient-to-br from-violet-500/[0.08] via-white/[0.02] to-amber-500/[0.05] p-6 backdrop-blur-xl sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <Link
                  to="/u/$username"
                  params={{ username: EDITOR_USERNAME }}
                  className="inline-flex items-center gap-1.5 font-medium text-violet-300 transition-colors hover:text-violet-200"
                >
                  <ArrowLeft className="size-3.5" aria-hidden /> Tüm Tematik Listeler
                </Link>
                <span aria-hidden className="text-slate-600">
                  ·
                </span>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-white"
                >
                  Ana Sayfaya Dön
                </Link>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-violet-500/15 px-3 py-1 font-mono text-xs font-semibold text-violet-200 tabular-nums">
                {activeThematicList.shows.length} dizi · {activeThematicList.tag}
              </span>
            </div>

            <div className="mt-5">
              <h2
                id="thematic-detail-heading"
                className="font-display text-2xl font-bold text-white sm:text-3xl"
              >
                {activeThematicList.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {activeThematicList.description}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Hazırlayan:{" "}
                <strong className="font-semibold text-white">{EDITOR_DISPLAY_NAME}</strong>
              </p>
            </div>

            <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {activeThematicList.shows.map((show, idx) => (
                <li key={show.tmdbId}>
                  <Link
                    to="/show/$id"
                    params={{ id: String(show.tmdbId) }}
                    className="group flex h-full flex-col rounded-2xl border border-white/10 bg-[#0B0E14]/65 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/50"
                  >
                    <div className="relative overflow-hidden rounded-xl">
                      <Poster
                        path={show.posterPath}
                        name={show.name}
                        size="w342"
                        priority={idx < 4}
                      />
                    </div>
                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <h3 className="truncate font-display text-base font-bold text-white transition-colors group-hover:text-violet-300">
                        {show.name}
                      </h3>
                      <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                        {show.year}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{show.note}</p>
                    <span className="mt-auto pt-3 text-xs font-semibold text-violet-300 group-hover:text-violet-200">
                      Dizi sayfasını aç →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {isEditorProfile && (
          <section aria-labelledby="editor-thematic-lists-heading" className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <ListVideo className="size-4 text-violet-400" aria-hidden />
                <h2
                  id="editor-thematic-lists-heading"
                  className="font-display text-xl font-bold text-white"
                >
                  Tematik Listeler
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {THEMATIC_LISTS.length} liste
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {THEMATIC_LISTS.map((list) => {
                const isSelected = activeThematicList?.id === list.id;
                return (
                  <Link
                    key={list.id}
                    to="/u/$username"
                    params={{ username: EDITOR_USERNAME }}
                    search={{ list: list.id }}
                    className={cn(
                      "group flex h-full flex-col justify-between rounded-2xl border p-5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5",
                      isSelected
                        ? "border-violet-400/70 bg-violet-500/[0.1] shadow-lg shadow-violet-950/40"
                        : "border-white/10 bg-white/[0.03] hover:border-violet-400/45",
                    )}
                  >
                    <div>
                      <div className="grid grid-cols-4 gap-2">
                        {list.shows.map((show) => (
                          <Poster
                            key={`${list.id}-${show.tmdbId}`}
                            path={show.posterPath}
                            name={show.name}
                            size="w342"
                            className="rounded-lg"
                          />
                        ))}
                      </div>
                      <h3 className="mt-4 font-display text-base font-bold text-white group-hover:text-violet-300">
                        {list.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {list.description}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="font-mono text-xs text-violet-300 tabular-nums">
                        {list.shows.length} dizi · {list.tag}
                      </span>
                      <span className="text-xs font-medium text-slate-400 group-hover:text-white">
                        {isSelected ? "Açık" : "Listeyi aç →"}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* 2. 'ŞU AN İZLEDİKLERİM (DEVAM EDENLER)' — S1E1 KÜÇÜK TATLI KUTUCUKLARLA */}
        {upNextList.length > 0 && (
          <section aria-labelledby="upnext-heading">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Play className="size-4 fill-violet-400 text-violet-400" aria-hidden />
                <h2 id="upnext-heading" className="font-display text-xl font-bold text-white">
                  Şu An İzlediklerim (Devam Edenler)
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {upNextList.length} aktif dizi
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {upNextList.map((show) => {
                const epNums = Array.from({ length: show.totalEpisodes }, (_, idx) => idx + 1);
                const doneCount = epNums.filter(
                  (n) => upNextChecked[`${show.tmdbId}-s${show.season}-e${n}`],
                ).length;
                const completed = doneCount >= show.totalEpisodes;
                const pct = Math.round((doneCount / show.totalEpisodes) * 100);
                return (
                  <div
                    key={show.tmdbId}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md transition-colors hover:border-violet-400/35"
                  >
                    {/* Top row: Season/Progress readout + Quick Season Dropdown */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold tracking-wide text-violet-400 tabular-nums">
                        SEZON {show.season} · {doneCount}/{show.totalEpisodes} BÖLÜM
                      </span>

                      <select
                        aria-label={`${show.showName} sezonu seç`}
                        value={show.season}
                        onChange={(e) => handleSeasonChange(show.tmdbId, Number(e.target.value))}
                        className="rounded-lg border border-white/15 bg-[#121622] px-2 py-1 text-xs font-medium text-slate-200 outline-none transition-colors hover:border-violet-400/50 focus-visible:ring-2 focus-visible:ring-violet-500"
                      >
                        {Array.from({ length: show.totalSeasons }, (_, idx) => idx + 1).map(
                          (sNum) => (
                            <option key={sNum} value={sNum}>
                              Sezon {sNum}
                            </option>
                          ),
                        )}
                      </select>
                    </div>

                    {/* Show Poster & Title */}
                    <div className="mt-4 flex items-center gap-3.5">
                      <Link
                        to="/show/$id"
                        params={{ id: String(show.tmdbId) }}
                        className="w-16 shrink-0 transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <Poster path={show.posterPath} name={show.showName} size="w342" priority />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          to="/show/$id"
                          params={{ id: String(show.tmdbId) }}
                          className="block truncate font-display text-lg font-bold text-white hover:text-violet-300"
                        >
                          {show.showName}
                        </Link>
                        <p className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums">
                          %{pct} tamamlandı
                        </p>
                      </div>
                    </div>

                    {/* Progress bar + S1E1 clickable episode boxes */}
                    <div className="mt-4">
                      <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-amber-400 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-5 gap-1.5">
                        {epNums.map((ep) => {
                          const isChecked = Boolean(
                            upNextChecked[`${show.tmdbId}-s${show.season}-e${ep}`],
                          );
                          const code = `S${show.season}E${ep}`;
                          return (
                            <button
                              key={code}
                              type="button"
                              onClick={() => handleToggleUpNextEpisode(show, show.season, ep)}
                              aria-pressed={isChecked}
                              aria-label={`${show.showName} ${code} ${isChecked ? "izlendi" : "izlenmedi"}`}
                              className={cn(
                                "flex h-8 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold tabular-nums transition-all duration-150",
                                isChecked
                                  ? "border-violet-400/70 bg-gradient-to-br from-violet-600/45 to-amber-500/25 text-white shadow-sm shadow-violet-950/50"
                                  : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-violet-400/50 hover:text-white",
                              )}
                            >
                              {code}
                            </button>
                          );
                        })}
                      </div>

                      {completed && (
                        <div className="mt-3 flex justify-end">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200">
                            Sezon Tamamlandı 🎉
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 3. MARATON İSTATİSTİKLERİ (TOPLAM SÜRE & BİTİRİLEN DİZİ) */}
        <section aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="sr-only">
            Maraton İstatistikleri
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Toplam İzleme Süresi</span>
                <Clock className="size-4 text-violet-400" aria-hidden />
              </div>
              <p className="mt-2.5 font-display text-xl font-bold text-white tabular-nums">
                {profile.stats.watchTimePrimary}
              </p>
              <p className="mt-1 font-mono text-xs text-violet-300 tabular-nums">
                {profile.stats.watchTimeSub}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Bitirilen Dizi</span>
                <Film className="size-4 text-amber-400" aria-hidden />
              </div>
              <p className="mt-2.5 font-display text-xl font-bold text-white tabular-nums">
                {profile.stats.completedPrimary}
              </p>
              <p className="mt-1 font-mono text-xs text-amber-300 tabular-nums">
                {profile.stats.completedSub}
              </p>
            </div>
          </div>
        </section>

        {/* 4. FAVORİ 4 DİZİ VİTRİNİ */}
        {(profile.favorites.length > 0 || isOwner) && (
          <section aria-labelledby="favorites-heading">
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-2.5">
              <h2 id="favorites-heading" className="font-display text-xl font-bold text-white">
                Favori Diziler
              </h2>
              {isOwner ? (
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {profile.favorites.length}/{MAX_FAVORITES}
                </span>
              ) : (
                <span className="font-mono text-xs text-amber-400 tabular-nums">
                  İlk {profile.favorites.length} Seçki
                </span>
              )}
            </div>

            {isOwner ? (
              <div>
                <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                  {Array.from({ length: MAX_FAVORITES }, (_, i) => {
                    const fav = profile.favorites[i];
                    return (
                      <li key={fav ? fav.tmdbId : `empty-${i}`} className="relative">
                        {fav ? (
                          <div className="group relative block">
                            <Link
                              to="/show/$id"
                              params={{ id: String(fav.tmdbId) }}
                              className="block"
                            >
                              <Poster
                                path={fav.posterPath}
                                name={fav.showName}
                                priority
                                className="transition-transform duration-200 group-hover:-translate-y-1 group-hover:ring-violet-400"
                              />
                              <p className="mt-2 truncate text-xs font-semibold text-slate-200 group-hover:text-violet-300">
                                {fav.showName}
                              </p>
                            </Link>
                            <button
                              type="button"
                              aria-label={`${fav.showName} dizisini favorilerden çıkar`}
                              className="absolute -right-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-sm hover:opacity-90"
                              onClick={() => {
                                const updated = removeFavorite(profile.favorites, fav.tmdbId);
                                updateFavoritesMutation.mutate(updated);
                              }}
                            >
                              <X className="size-3.5" aria-hidden />
                            </button>
                          </div>
                        ) : (
                          <div className="flex aspect-[2/3] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-2 text-center text-slate-400">
                            <Plus className="mb-1 size-5 opacity-60" aria-hidden />
                            <span className="text-[11px]">Boş slot</span>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {profile.favorites.length < MAX_FAVORITES && (
                  <InlineFavoritePicker
                    favorites={profile.favorites}
                    onPick={(show) => {
                      const updated = addFavorite(profile.favorites, show);
                      updateFavoritesMutation.mutate(updated);
                    }}
                  />
                )}
              </div>
            ) : (
              <ul
                className={cn(
                  "grid gap-4",
                  profile.favorites.length === 4
                    ? "grid-cols-2 sm:grid-cols-4"
                    : "grid-cols-2 sm:grid-cols-5",
                )}
              >
                {profile.favorites.map((fav) => (
                  <li key={fav.tmdbId}>
                    <Link
                      to="/show/$id"
                      params={{ id: String(fav.tmdbId) }}
                      className="group block"
                    >
                      <Poster
                        path={fav.posterPath}
                        name={fav.showName}
                        priority
                        className="transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:ring-violet-400/70"
                      />
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-white transition-colors group-hover:text-violet-300">
                          {fav.showName}
                        </p>
                        {fav.year && (
                          <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                            {fav.year}
                          </span>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* 5. SEKMELİ ALT ALAN: EN SOLDA ŞU AN İZLENENLER -> İZLEMEYİ PLANLADIKLARIM -> YARIM BIRAKILANLAR -> EN SAĞDA BİTİRİLEN DİZİLER */}
        <section aria-label="Profil sekmeleri">
          <nav
            className="flex gap-6 overflow-x-auto border-b border-white/10"
            aria-label="Profil bölümleri"
          >
            <Link
              to="/u/$username"
              params={{ username: profile.username }}
              search={{ tab: "watching" }}
              resetScroll={false}
              className={tabClass(activeTab === "watching")}
            >
              <Play className="size-4 text-violet-400" aria-hidden />
              Şu An İzlenenler ({upNextList.length})
            </Link>
            <Link
              to="/u/$username"
              params={{ username: profile.username }}
              search={{ tab: "watchlist" }}
              resetScroll={false}
              className={tabClass(activeTab === "watchlist")}
            >
              <Clock className="size-4 text-amber-400" aria-hidden />
              İzlemeyi Planladıklarım ({watchlist.length})
            </Link>
            <Link
              to="/u/$username"
              params={{ username: profile.username }}
              search={{ tab: "dropped" }}
              resetScroll={false}
              className={tabClass(activeTab === "dropped")}
            >
              <AlertTriangle className="size-4 text-amber-400" aria-hidden />
              Yarım Bırakılanlar ({profile.dropped.length})
            </Link>
            <Link
              to="/u/$username"
              params={{ username: profile.username }}
              search={{ tab: "completed" }}
              resetScroll={false}
              className={tabClass(activeTab === "completed")}
            >
              <CheckCircle2 className="size-4 text-violet-400" aria-hidden />
              Bitirilen Diziler ({watched.length})
            </Link>
          </nav>

          <div className="mt-6">
            {activeTab === "watching" && (
              <div className="space-y-6">
                {canEditShowcase && (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="font-display text-sm font-bold text-white">
                          Şu An İzlediklerine Dizi Ekle
                        </h3>
                        <p className="text-xs text-slate-400">
                          Yeni başladığın diziyi ekle ve S1E1 kutucuklarıyla bölüm bölüm takip et.
                        </p>
                      </div>
                      <div className="w-full sm:max-w-xs">
                        <Input
                          type="search"
                          value={watchingQuery}
                          onChange={(e) => setWatchingQuery(e.target.value)}
                          placeholder="Dizi ara ve takibe al…"
                          className="h-9 border-white/10 bg-[#0B0E14]/60 text-sm"
                        />
                      </div>
                    </div>

                    {watchingQuery.trim().length >= 2 && (
                      <div className="mt-3 rounded-xl border border-white/10 bg-[#121622] shadow-lg">
                        {watchingSearch.isLoading ? (
                          <p className="p-3 text-xs text-muted-foreground">Aranıyor…</p>
                        ) : watchingSearch.data?.error ? (
                          <div className="p-2">
                            <TmdbNotice
                              error={watchingSearch.data.error}
                              message={watchingSearch.data.errorMessage}
                              compact
                            />
                          </div>
                        ) : (watchingSearch.data?.results ?? []).filter(
                            (r) => !upNextList.some((u) => u.tmdbId === r.id),
                          ).length === 0 ? (
                          <p className="p-3 text-xs text-muted-foreground">Sonuç bulunamadı.</p>
                        ) : (
                          <ul className="max-h-56 divide-y divide-white/5 overflow-y-auto">
                            {(watchingSearch.data?.results ?? [])
                              .filter((r) => !upNextList.some((u) => u.tmdbId === r.id))
                              .slice(0, 5)
                              .map((r) => (
                                <li key={r.id}>
                                  <button
                                    type="button"
                                    className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-white/[0.06]"
                                    onClick={() => handleAddWatchingShow(r)}
                                  >
                                    <Poster
                                      path={r.posterPath}
                                      name={r.name}
                                      size="w185"
                                      className="w-8 shrink-0"
                                    />
                                    <span className="min-w-0 flex-1 truncate font-medium text-white">
                                      {r.name}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-md bg-violet-600/20 px-2 py-1 text-xs font-medium text-violet-300">
                                      <Plus className="size-3.5" aria-hidden /> Takibe Al
                                    </span>
                                  </button>
                                </li>
                              ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {upNextList.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-white/10 py-14 text-center text-sm text-slate-400">
                    Şu an takip ettiğin aktif bir dizi yok.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {upNextList.map((show) => {
                      const epNums = Array.from(
                        { length: show.totalEpisodes },
                        (_, idx) => idx + 1,
                      );
                      const doneCount = epNums.filter(
                        (n) => upNextChecked[`${show.tmdbId}-s${show.season}-e${n}`],
                      ).length;
                      const pct = Math.round((doneCount / show.totalEpisodes) * 100);
                      return (
                        <div
                          key={`tab-${show.tmdbId}`}
                          className="relative flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md"
                        >
                          {canEditShowcase && (
                            <button
                              type="button"
                              aria-label={`${show.showName} dizisini devam edenlerden çıkar`}
                              onClick={() => handleRemoveWatchingShow(show.tmdbId)}
                              className="absolute right-3 top-3 flex size-6 items-center justify-center rounded-full bg-[#0B0E14]/70 text-slate-400 transition-colors hover:bg-destructive hover:text-white"
                            >
                              <X className="size-3.5" aria-hidden />
                            </button>
                          )}

                          <div className="flex items-center gap-3.5 pr-8">
                            <Link
                              to="/show/$id"
                              params={{ id: String(show.tmdbId) }}
                              className="w-14 shrink-0"
                            >
                              <Poster path={show.posterPath} name={show.showName} size="w342" />
                            </Link>
                            <div className="min-w-0 flex-1">
                              <Link
                                to="/show/$id"
                                params={{ id: String(show.tmdbId) }}
                                className="block truncate font-display text-base font-bold text-white hover:text-violet-300"
                              >
                                {show.showName}
                              </Link>
                              <p className="mt-0.5 font-mono text-xs text-violet-300 tabular-nums">
                                Sezon {show.season} · {doneCount}/{show.totalEpisodes} Bölüm (%{pct}
                                )
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 grid grid-cols-5 gap-1.5">
                            {epNums.map((ep) => {
                              const isChecked = Boolean(
                                upNextChecked[`${show.tmdbId}-s${show.season}-e${ep}`],
                              );
                              const code = `S${show.season}E${ep}`;
                              return (
                                <button
                                  key={`tab-${code}`}
                                  type="button"
                                  onClick={() => handleToggleUpNextEpisode(show, show.season, ep)}
                                  aria-pressed={isChecked}
                                  className={cn(
                                    "flex h-8 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold tabular-nums transition-all duration-150",
                                    isChecked
                                      ? "border-violet-400/70 bg-gradient-to-br from-violet-600/45 to-amber-500/25 text-white"
                                      : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-violet-400/50 hover:text-white",
                                  )}
                                >
                                  {code}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "dropped" && (
              <div>
                {profile.dropped.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-white/10 py-14 text-center text-sm text-slate-400">
                    Yarım bırakılan dizi yok.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {profile.dropped.map((item) => (
                      <article
                        key={item.tmdbId}
                        className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md transition-colors hover:border-amber-400/35"
                      >
                        <Link
                          to="/show/$id"
                          params={{ id: String(item.tmdbId) }}
                          className="w-20 shrink-0 transition-transform duration-200 hover:-translate-y-0.5"
                        >
                          <Poster path={item.posterPath} name={item.showName} size="w185" />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <Link
                                to="/show/$id"
                                params={{ id: String(item.tmdbId) }}
                                className="font-display text-base font-bold text-white hover:text-amber-300"
                              >
                                {item.showName}
                              </Link>
                              {item.year && (
                                <span className="ml-2 font-mono text-xs text-slate-400 tabular-nums">
                                  {item.year}
                                </span>
                              )}
                            </div>

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                              <AlertTriangle className="size-3" aria-hidden />
                              {item.droppedAt}
                            </span>
                          </div>

                          <p className="mt-3 rounded-xl border border-white/10 bg-[#0B0E14]/60 p-3 text-sm leading-relaxed text-slate-300">
                            <span className="font-semibold text-amber-300">Not:</span> &ldquo;
                            {item.note}&rdquo;
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "completed" && (
              <div>
                {watched.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-white/10 py-14 text-center text-sm text-slate-400">
                    Henüz bitirilen bir dizi yok.
                  </p>
                ) : (
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-display text-base font-semibold text-white">
                        Bitirilen Diziler ve Puanları
                      </h3>
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {watched.length} dizi tamamlandı
                      </span>
                    </div>
                    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                      {watched.map((entry, i) => (
                        <li
                          key={entry.id}
                          className="group rounded-2xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur-md transition-colors hover:border-violet-400/40"
                        >
                          <Link
                            to="/show/$id"
                            params={{ id: String(entry.tmdbId) }}
                            className="block"
                          >
                            <Poster
                              path={entry.posterPath}
                              name={entry.showName}
                              size="w342"
                              priority={i < 6}
                              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:ring-violet-400"
                            />
                            <p className="mt-2.5 truncate font-display text-sm font-bold text-white group-hover:text-violet-300">
                              {entry.showName}
                            </p>
                            <div className="mt-1 flex items-center justify-between gap-2">
                              {entry.year ? (
                                <span className="font-mono text-xs text-slate-400 tabular-nums">
                                  {entry.year}
                                </span>
                              ) : (
                                <span />
                              )}
                              {entry.rating !== null && (
                                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amber-300 tabular-nums">
                                  <Star className="size-3 fill-amber-300" aria-hidden />
                                  {entry.rating.toFixed(1)}/5
                                </span>
                              )}
                            </div>
                            {entry.rating !== null ? (
                              <Stars value={entry.rating} className="mt-1.5" />
                            ) : (
                              <p className="mt-1.5 text-[11px] text-slate-500">Puan verilmedi</p>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {activeTab === "watchlist" && (
              <div>
                {canEditShowcase && (
                  <InlineWatchlistSearch
                    existingIds={watchlist.map((w) => w.tmdbId)}
                    onAdd={(show) => void handleAddWatchlistShow(show)}
                  />
                )}

                {watchlist.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-white/10 py-14 text-center text-sm text-slate-400">
                    İzleme listesi boş. Yukarıdan dizi arayıp listene ekleyebilirsin.
                  </p>
                ) : (
                  <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {watchlist.map((entry, i) => {
                      const alreadyTracked = upNextList.some((u) => u.tmdbId === entry.tmdbId);
                      return (
                        <li
                          key={entry.id}
                          className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md transition-colors hover:border-violet-400/35"
                        >
                          {canEditShowcase && (
                            <button
                              type="button"
                              aria-label={`${entry.showName} dizisini izleme listesinden çıkar`}
                              onClick={() => void handleRemoveFromWatchlist(entry.tmdbId)}
                              className="absolute right-3 top-3 z-10 flex size-6 items-center justify-center rounded-full bg-[#0B0E14]/80 text-slate-300 opacity-0 transition-opacity hover:bg-destructive hover:text-white group-hover:opacity-100"
                            >
                              <X className="size-3.5" aria-hidden />
                            </button>
                          )}

                          <div>
                            <Link
                              to="/show/$id"
                              params={{ id: String(entry.tmdbId) }}
                              className="flex items-center gap-3.5"
                            >
                              <div className="w-14 shrink-0">
                                <Poster
                                  path={entry.posterPath}
                                  name={entry.showName}
                                  size="w185"
                                  priority={i < 6}
                                  className="transition-transform group-hover:-translate-y-0.5 group-hover:ring-violet-400"
                                />
                              </div>
                              <div className="min-w-0 flex-1 pr-6">
                                <p className="truncate font-display text-base font-bold text-white group-hover:text-violet-300">
                                  {entry.showName}
                                </p>
                                {entry.year && (
                                  <p className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums">
                                    {entry.year}
                                  </p>
                                )}
                              </div>
                            </Link>

                            {/* Sezon & Bölüm Takip Kutucukları */}
                            <WatchlistEpisodeBoxes
                              tmdbId={entry.tmdbId}
                              showName={entry.showName}
                              completedEpisodes={watchlistEpisodes}
                              onToggleEpisode={(season, ep, totalInSeason) => {
                                const key = `${entry.tmdbId}-s${season}-e${ep}`;
                                setWatchlistEpisodes((prev) => {
                                  const nextVal = !prev[key];
                                  const next = { ...prev, [key]: nextVal };
                                  if (typeof window !== "undefined") {
                                    localStorage.setItem(
                                      `dizilog-watchlist-eps-${profile.username.toLowerCase()}`,
                                      JSON.stringify(next),
                                    );
                                  }
                                  const finishedCount = Array.from(
                                    { length: totalInSeason },
                                    (_, idx) => idx + 1,
                                  ).filter((n) => next[`${entry.tmdbId}-s${season}-e${n}`]).length;
                                  if (nextVal && finishedCount === totalInSeason) {
                                    toast.success(
                                      `${entry.showName} — ${season}. Sezon tamamen bitti!`,
                                    );
                                  } else if (nextVal) {
                                    toast.success(
                                      `${entry.showName} ${formatEpisodeCode(season, ep)} tamamlandı`,
                                    );
                                  }
                                  return next;
                                });
                              }}
                            />
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            disabled={alreadyTracked}
                            onClick={() => handleTrackFromWatchlist(entry)}
                            className={cn(
                              "mt-3 h-8 w-full text-xs font-semibold",
                              alreadyTracked
                                ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/15"
                                : "bg-violet-600/20 text-violet-200 hover:bg-violet-600 hover:text-white",
                            )}
                          >
                            {alreadyTracked ? (
                              <>
                                <Check className="size-3.5" aria-hidden /> Bölüm Takibinde
                              </>
                            ) : (
                              <>
                                <Play className="size-3.5" aria-hidden /> Bölüm Takibine Al
                              </>
                            )}
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        </section>

        {/* KİŞİSEL İZLEME LİSTELERİM (SEKMELERİN ALTINDA) */}
        {!isEditorProfile && (
          <section aria-labelledby="custom-lists-heading" className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <ListVideo className="size-4 text-violet-400" aria-hidden />
                <h2 id="custom-lists-heading" className="font-display text-xl font-bold text-white">
                  Listelerim
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {localLists.length} liste
              </span>
            </div>

            {canEditShowcase && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
                {!creatingList ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-sm font-bold text-white">
                        Kendi İzleme Listeni Oluştur
                      </h3>
                      <p className="text-xs text-slate-400">
                        Sevdiğin türlere veya ruh hâllerine göre özel listeler hazırla.
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setCreatingList(true)}
                      className="gap-1.5 bg-violet-600 text-xs font-semibold text-white hover:bg-violet-500"
                    >
                      <BookmarkPlus className="size-4" aria-hidden /> Yeni Liste Oluştur
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <h3 className="font-display text-sm font-bold text-white">
                      Yeni İzleme Listesi
                    </h3>
                    <Input
                      value={newListTitle}
                      onChange={(e) => setNewListTitle(e.target.value)}
                      placeholder="Liste adı (örn. Hafta Sonu İzlenecekler)"
                      className="border-white/10 bg-[#0B0E14]/60 text-sm"
                    />
                    <Input
                      value={newListDesc}
                      onChange={(e) => setNewListDesc(e.target.value)}
                      placeholder="Kısa açıklama (isteğe bağlı)"
                      className="border-white/10 bg-[#0B0E14]/60 text-sm"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setCreatingList(false)}
                      >
                        Vazgeç
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleCreateCustomList}
                        className="bg-violet-600 text-white hover:bg-violet-500"
                      >
                        Listeyi Oluştur
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {localLists.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-white/10 py-14 text-center text-sm text-slate-400">
                Henüz oluşturulmuş bir liste yok.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {localLists.map((list) => (
                  <Link
                    key={list.id}
                    to="/search"
                    search={{ filtre: list.filter }}
                    className="group block rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md transition-colors hover:border-violet-400/40"
                  >
                    <div className="grid grid-cols-4 gap-2">
                      {list.posters.map((path, idx) => (
                        <Poster
                          key={`${list.id}-${idx}`}
                          path={path}
                          name={list.title}
                          size="w342"
                        />
                      ))}
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-white group-hover:text-violet-300">
                      {list.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">{list.description}</p>
                    <p className="mt-2 font-mono text-xs text-violet-300 tabular-nums">
                      {list.count} dizi
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        <Dialog open={followModal !== null} onOpenChange={(o) => !o && setFollowModal(null)}>
          <DialogContent className="border-white/10 bg-[#121622] sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {followModal === "followers" ? "Takipçiler" : "Takip edilenler"}
              </DialogTitle>
            </DialogHeader>
            <div className="max-h-80 overflow-y-auto">
              {((followModal === "followers" ? profile.followers : profile.following) ?? [])
                .length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">Liste boş.</p>
              ) : (
                <ul className="divide-y divide-white/10">
                  {(
                    (followModal === "followers" ? profile.followers : profile.following) ?? []
                  ).map((item) => (
                    <li key={item.username} className="py-3">
                      <Link
                        to="/u/$username"
                        params={{ username: item.username }}
                        className="flex items-center gap-3 hover:opacity-80"
                        onClick={() => setFollowModal(null)}
                      >
                        <UserAvatar
                          username={item.username}
                          url={item.avatarUrl}
                          className="size-10"
                        />
                        <span className="font-medium">{item.username}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
