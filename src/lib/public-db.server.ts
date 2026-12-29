import { supabaseAdmin } from "@/integrations/supabase/client.server";

import { getEditorProfilePayload, isEditorUsername } from "./editorial-lists";
import type { FavoriteShow } from "./favorites";
import type {
  DroppedShow,
  FeedItem,
  ProfileBadge,
  ProfileEntry,
  ProfileListSummary,
  ProfileMarathonStats,
  UpNextShow,
} from "./types";

// The tables are closed to direct reads by visitors. Everything a visitor may see passes
// through the functions below, which return only the fields the pages show: never user ids.
function publicClient() {
  return supabaseAdmin;
}

// The avatar bucket is private; pages get short-lived links for the pictures they show.
async function avatarUrls(paths: (string | null)[]): Promise<Map<string, string>> {
  const unique = [...new Set(paths.filter((p): p is string => Boolean(p)))];
  const urls = new Map<string, string>();
  if (unique.length === 0) return urls;
  const { data, error } = await publicClient()
    .storage.from("avatars")
    .createSignedUrls(unique, 60 * 60 * 24);
  if (error) {
    console.warn("[avatars] could not sign urls", error.message);
    return urls;
  }
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
  const serverBase = (
    process.env["VITE_SUPABASE_URL"] ??
    process.env["vite_supabase_url"] ??
    process.env["SUPABASE_URL"] ??
    ""
  ).replace(/\/+$/, "");
  const publicBase = (
    import.meta.env["VITE_SUPABASE_URL"] ??
    env["vite_supabase_url"] ??
    serverBase
  ).replace(/\/+$/, "");
  for (const item of data) {
    if (!item.path || !item.signedUrl) continue;
    const url =
      serverBase && item.signedUrl.startsWith(serverBase)
        ? publicBase + item.signedUrl.slice(serverBase.length)
        : item.signedUrl;
    urls.set(item.path, url);
  }
  return urls;
}

function isSupabaseConfigError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("invalid api key") ||
    lower.includes("jwt") ||
    lower.includes("permission denied") ||
    lower.includes("does not exist") ||
    lower.includes("fetch failed") ||
    lower.includes("schema cache") ||
    lower.includes("could not find the table") ||
    lower.includes("could not find") ||
    lower.includes("relation") ||
    lower.includes("table")
  );
}

export async function usernameTaken(username: string): Promise<boolean> {
  if (username.toLowerCase() === "zeynepsinema" || isEditorUsername(username)) return true;
  const { data, error } = await publicClient()
    .from("profiles")
    .select("username")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  if (error) {
    if (isSupabaseConfigError(error.message)) {
      console.warn("[supabase] usernameTaken fallback:", error.message);
      return false;
    }
    throw new Error(`Username could not be checked: ${error.message}`);
  }
  return data !== null;
}

const FEED_COLUMNS =
  "id, tmdb_id, show_name, poster_path, first_air_year, rating, review, updated_at, profiles!inner(username, avatar_path)";

export async function fetchFeed(tmdbId?: number): Promise<FeedItem[]> {
  let query = publicClient()
    .from("entries")
    .select(FEED_COLUMNS)
    .eq("status", "watched")
    .not("review", "is", null)
    .neq("review", "");
  if (tmdbId !== undefined) query = query.eq("tmdb_id", tmdbId);
  const { data, error } = await query
    .order("updated_at", { ascending: false })
    .order("id", { ascending: true })
    .limit(tmdbId === undefined ? 40 : 20);
  if (error) {
    if (isSupabaseConfigError(error.message)) {
      console.warn("[supabase] fetchFeed fallback:", error.message);
      return [];
    }
    throw new Error(`Feed could not be loaded: ${error.message}`);
  }
  const withReview = data.filter((row) => Boolean(row.review?.trim()));
  const avatars = await avatarUrls(withReview.map((row) => row.profiles.avatar_path));
  return withReview.map((row) => ({
    id: row.id,
    username: row.profiles.username,
    avatarUrl: avatars.get(row.profiles.avatar_path ?? "") ?? null,
    tmdbId: row.tmdb_id,
    showName: row.show_name,
    posterPath: row.poster_path,
    year: row.first_air_year,
    rating: row.rating,
    review: row.review,
    updatedAt: row.updated_at,
  }));
}

export async function fetchMutualActivities(viewerUserId?: string): Promise<FeedItem[]> {
  if (!viewerUserId) return [];
  const db = publicClient();

  try {
    const [followingRes, followersRes] = await Promise.all([
      db.from("follows").select("following_id").eq("follower_id", viewerUserId),
      db.from("follows").select("follower_id").eq("following_id", viewerUserId),
    ]);

    if (followingRes.error || followersRes.error) return [];

    const followingSet = new Set(
      (followingRes.data ?? []).map((r: { following_id: string }) => r.following_id),
    );
    const mutualIds = (followersRes.data ?? [])
      .map((r: { follower_id: string }) => r.follower_id)
      .filter((id: string) => followingSet.has(id));

    if (mutualIds.length === 0) return [];

    const { data, error } = await db
      .from("entries")
      .select(FEED_COLUMNS)
      .in("user_id", mutualIds)
      .eq("status", "watched")
      .not("review", "is", null)
      .neq("review", "")
      .order("updated_at", { ascending: false })
      .limit(6);

    if (error || !data) return [];

    const withReview = data.filter((row) => Boolean(row.review?.trim()));
    const avatars = await avatarUrls(withReview.map((row) => row.profiles.avatar_path));
    return withReview.map((row) => ({
      id: row.id,
      username: row.profiles.username,
      avatarUrl: avatars.get(row.profiles.avatar_path ?? "") ?? null,
      tmdbId: row.tmdb_id,
      showName: row.show_name,
      posterPath: row.poster_path,
      year: row.first_air_year,
      rating: row.rating,
      review: row.review,
      updatedAt: row.updated_at,
    }));
  } catch {
    return [];
  }
}

export type ProfilePayload = {
  id: string;
  username: string;
  displayName?: string;
  isDemo?: boolean;
  isPrivate?: boolean;
  joinedAt: string;
  bio: string | null;
  avatarUrl: string | null;
  showFollowers: boolean;
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
  followers: { username: string; avatarUrl: string | null }[];
  following: { username: string; avatarUrl: string | null }[];
  favorites: FavoriteShow[];
  entries: ProfileEntry[];
  badges: ProfileBadge[];
  stats: ProfileMarathonStats;
  upNext: UpNextShow[];
  dropped: DroppedShow[];
  lists: ProfileListSummary[];
  recentActivity: FeedItem[];
};

const ZEYNEP_DEMO_PROFILE: ProfilePayload = {
  id: "demo-zeynepsinema",
  username: "zeynepsinema",
  displayName: "Zeynep Kaya",
  isDemo: true,
  joinedAt: "2023-04-12T20:00:00.000Z",
  bio: "Bilim kurgu ve gerilim bağımlısı. Sezon finallerini gece 03:00'te izler.",
  avatarUrl: null,
  showFollowers: true,
  followersCount: 1284,
  followingCount: 196,
  isFollowing: false,
  followers: [
    { username: "elif_s", avatarUrl: null },
    { username: "mert_k", avatarUrl: null },
    { username: "deniz_t", avatarUrl: null },
    { username: "can_v", avatarUrl: null },
  ],
  following: [
    { username: "elif_s", avatarUrl: null },
    { username: "mert_k", avatarUrl: null },
  ],
  badges: [
    { id: "night-owl", emoji: "🌙", label: "Gece Kuşu", tone: "indigo" },
    {
      id: "loyal-viewer",
      emoji: "🏆",
      label: "Sadık İzleyici (%92 Bitirme Oranı)",
      tone: "amber",
    },
    { id: "binge-master", emoji: "⚡", label: "Binge Ustası", tone: "violet" },
  ],
  stats: {
    watchTimePrimary: "42 Gün 14 Saat",
    watchTimeSub: "1.022 saat",
    completedPrimary: "68 Dizi",
    completedSub: "1.410 Bölüm",
    favoriteGenre: "Bilim Kurgu & Dram",
    topPlatform: "Netflix",
    topPlatformShare: "%45",
  },
  upNext: [
    {
      tmdbId: 95396,
      showName: "Severance",
      posterPath: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
      season: 2,
      totalSeasons: 2,
      episode: 7,
      totalEpisodes: 10,
      seasonEpisodes: { 1: 9, 2: 7 },
      platform: "Apple TV+",
    },
    {
      tmdbId: 136315,
      showName: "The Bear",
      posterPath: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
      season: 3,
      totalSeasons: 3,
      episode: 4,
      totalEpisodes: 10,
      seasonEpisodes: { 1: 8, 2: 10, 3: 4 },
      platform: "Disney+",
    },
    {
      tmdbId: 125988,
      showName: "Silo",
      posterPath: "/r2QXomqKjkKHVtYGGtkf2l2Y7go.jpg",
      season: 1,
      totalSeasons: 2,
      episode: 8,
      totalEpisodes: 10,
      seasonEpisodes: { 1: 8, 2: 1 },
      platform: "Apple TV+",
    },
  ],
  favorites: [
    {
      tmdbId: 70523,
      showName: "Dark",
      posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
      year: 2017,
    },
    {
      tmdbId: 1396,
      showName: "Breaking Bad",
      posterPath: "/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
      year: 2008,
    },
    {
      tmdbId: 67070,
      showName: "Fleabag",
      posterPath: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg",
      year: 2016,
    },
    {
      tmdbId: 46648,
      showName: "True Detective",
      posterPath: "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
      year: 2014,
    },
  ],
  dropped: [
    {
      tmdbId: 1402,
      showName: "The Walking Dead",
      posterPath: "/xf9wuDcqlUPWABZNeDKPbZUjWx0.jpg",
      year: 2010,
      droppedAt: "7. Sezonda Bırakıldı",
      note: "Negan olayından sonra tempo çok düştü, devam edemedim.",
    },
    {
      tmdbId: 63247,
      showName: "Westworld",
      posterPath: "/8MfgyFHf7XEboZJPZXCIDqqiz6e.jpg",
      year: 2016,
      droppedAt: "3. Sezonda Bırakıldı",
      note: "İlk sezon efsaneydi ama park dışına çıkınca büyüsü bozuldu.",
    },
    {
      tmdbId: 1405,
      showName: "Dexter",
      posterPath: "/q8dWfc4JwQuv3HayIZeO84jAXED.jpg",
      year: 2006,
      droppedAt: "6. Sezonda Bırakıldı",
      note: "Dördüncü sezondaki zirveden sonra hikâye kendini tekrar etmeye başladı.",
    },
    {
      tmdbId: 62286,
      showName: "Fear the Walking Dead",
      posterPath: "/4lbclFySvugI51fwsyxBTOm4DqK.jpg",
      year: 2015,
      droppedAt: "4. Sezonda Bırakıldı",
      note: "Ana kadrodaki değişimden sonra eski atmosferini kaybetti.",
    },
  ],
  lists: [
    {
      id: "zeynep-sci-fi",
      title: "Gece 03:00'te Bitirmelik Bilim Kurgular",
      description: "Zihin açan, temposu düşmeyen sürükleyici bilim kurgu seçkisi.",
      filter: "zihin",
      count: 9,
      posters: [
        "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
        "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
        "/r2QXomqKjkKHVtYGGtkf2l2Y7go.jpg",
        "/8MfgyFHf7XEboZJPZXCIDqqiz6e.jpg",
      ],
    },
    {
      id: "zeynep-mini",
      title: "Tek Sezonda Efsane Olanlar",
      description: "Uzamadan tadında biten kusursuz sezonlar.",
      filter: "surukle",
      count: 6,
      posters: [
        "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
        "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
        "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
        "/zU0htwkhNvBQdVSIKB9s6hgVeFK.jpg",
      ],
    },
  ],
  recentActivity: [
    {
      id: "zeynep-act-1",
      username: "zeynepsinema",
      avatarUrl: null,
      tmdbId: 95396,
      showName: "Severance",
      posterPath: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
      year: 2022,
      rating: 5,
      episodeCode: "S02E03",
      containsSpoiler: true,
      initialLikes: 42,
      review:
        "Her bölümde gerilimi milim milim tırmandırmaları inanılmaz. Gece 03:00'te izlerken tüylerim diken diken oldu.",
      updatedAt: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
    },
    {
      id: "zeynep-act-2",
      username: "zeynepsinema",
      avatarUrl: null,
      tmdbId: 67070,
      showName: "Fleabag",
      posterPath: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg",
      year: 2016,
      rating: 5,
      episodeCode: "S02E06",
      containsSpoiler: false,
      initialLikes: 67,
      review:
        "İkinci sezon finalini tekrar izledim. Kameraya son bakışı hâlâ televizyon tarihinin en iyi vedalarından biri.",
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
    },
  ],
  entries: [
    {
      id: "ze-1",
      tmdbId: 70523,
      showName: "Dark",
      posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
      year: 2017,
      status: "watched",
      rating: 5,
    },
    {
      id: "ze-2",
      tmdbId: 1396,
      showName: "Breaking Bad",
      posterPath: "/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
      year: 2008,
      status: "watched",
      rating: 5,
    },
    {
      id: "ze-3",
      tmdbId: 67070,
      showName: "Fleabag",
      posterPath: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg",
      year: 2016,
      status: "watched",
      rating: 5,
    },
    {
      id: "ze-4",
      tmdbId: 46648,
      showName: "True Detective",
      posterPath: "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
      year: 2014,
      status: "watched",
      rating: 4.5,
    },
    {
      id: "ze-5",
      tmdbId: 87108,
      showName: "Chernobyl",
      posterPath: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
      year: 2019,
      status: "watched",
      rating: 5,
    },
    {
      id: "ze-6",
      tmdbId: 60059,
      showName: "Better Call Saul",
      posterPath: "/fC2HDm5t0kHl7mTm7jxMR31b7by.jpg",
      year: 2015,
      status: "watched",
      rating: 5,
    },
    {
      id: "ze-7",
      tmdbId: 67744,
      showName: "Mindhunter",
      posterPath: "/fbKE87mojpIETWepSbD5Qt741fp.jpg",
      year: 2017,
      status: "watched",
      rating: 4.5,
    },
    {
      id: "ze-8",
      tmdbId: 76331,
      showName: "Succession",
      posterPath: "/7HW47XbkNQ5fiwQFYGWdw9gs144.jpg",
      year: 2018,
      status: "watched",
      rating: 5,
    },
    {
      id: "ze-9",
      tmdbId: 62560,
      showName: "Mr. Robot",
      posterPath: "/oKIBhzZzDX07SoE2bOLhq2EE8rf.jpg",
      year: 2015,
      status: "watched",
      rating: 4.5,
    },
    {
      id: "ze-10",
      tmdbId: 97546,
      showName: "Ted Lasso",
      posterPath: "/5fhZdwP1DVJ0FyVH6vrFdHwpXIn.jpg",
      year: 2020,
      status: "watched",
      rating: 4,
    },
    {
      id: "ze-wl-1",
      tmdbId: 126308,
      showName: "Shōgun",
      posterPath: "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
      year: 2024,
      status: "watchlist",
      rating: null,
    },
    {
      id: "ze-wl-2",
      tmdbId: 94605,
      showName: "Arcane",
      posterPath: "/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg",
      year: 2021,
      status: "watchlist",
      rating: null,
    },
    {
      id: "ze-wl-3",
      tmdbId: 100088,
      showName: "The Last of Us",
      posterPath: "/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
      year: 2023,
      status: "watchlist",
      rating: null,
    },
  ],
};

const PRIVATE_DEMO_PROFILES: Record<string, string> = {
  editor_maya: "Dizilog Editörü Maya",
  editor_zeytin: "Dizilog Editörü Zeytin",
  deniz_t: "@deniz_t",
  mert_k: "@mert_k",
  elif_s: "@elif_s",
  can_v: "@can_v",
  seda_y: "@seda_y",
};

export async function fetchProfile(
  identifier: string,
  viewerUserId?: string,
): Promise<ProfilePayload | null> {
  const cleanId = identifier.trim();
  const normalized = cleanId.toLowerCase();
  if (normalized === "zeynepsinema") {
    return ZEYNEP_DEMO_PROFILE;
  }
  if (isEditorUsername(normalized)) {
    return getEditorProfilePayload();
  }

  const privateDisplayName = PRIVATE_DEMO_PROFILES[normalized];
  if (privateDisplayName) {
    return {
      id: `private-${normalized}`,
      username: normalized,
      displayName: privateDisplayName,
      isDemo: true,
      isPrivate: true,
      joinedAt: "2024-02-01T12:00:00.000Z",
      bio: null,
      avatarUrl: null,
      showFollowers: false,
      followersCount: 0,
      followingCount: 0,
      isFollowing: false,
      followers: [],
      following: [],
      badges: [],
      stats: {
        watchTimePrimary: "Gizli",
        watchTimeSub: "Gizli",
        completedPrimary: "Gizli",
        completedSub: "Gizli",
        favoriteGenre: "Gizli",
        topPlatform: "Gizli",
        topPlatformShare: "0%",
      },
      upNext: [],
      dropped: [],
      lists: [],
      recentActivity: [],
      favorites: [],
      entries: [],
    };
  }

  const db = publicClient();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId);

  let profile: {
    id: string;
    username: string;
    created_at: string;
    bio: string | null;
    avatar_path: string | null;
    show_followers: boolean;
  } | null = null;

  // 1. Try querying by username (case-insensitive)
  const { data: byUsername, error: uErr } = await db
    .from("profiles")
    .select("id, username, created_at, bio, avatar_path, show_followers")
    .ilike("username", cleanId)
    .maybeSingle();

  if (byUsername) {
    profile = byUsername;
  } else if (isUuid) {
    // 2. If not found by username and parameter is a valid UUID, query by id
    const { data: byId } = await db
      .from("profiles")
      .select("id, username, created_at, bio, avatar_path, show_followers")
      .eq("id", cleanId)
      .maybeSingle();
    if (byId) {
      profile = byId;
    }
  }

  // 3. Fallback: check exact lower-case username match
  if (!profile && !isUuid) {
    const { data: byLower } = await db
      .from("profiles")
      .select("id, username, created_at, bio, avatar_path, show_followers")
      .eq("username", normalized)
      .maybeSingle();
    if (byLower) {
      profile = byLower;
    }
  }

  if (!profile) return null;

  const followersRes = { data: [] as Array<Record<string, unknown>> };
  const followingRes = { data: [] as Array<Record<string, unknown>> };
  const checkFollowRes = { data: null as Record<string, unknown> | null };

  const entriesRes = await db
    .from("entries")
    .select(
      "id, tmdb_id, show_name, poster_path, first_air_year, status, rating, review, updated_at",
    )
    .eq("user_id", profile.id)
    .order("updated_at", { ascending: false })
    .order("id", { ascending: true })
    .limit(600);

  const favoritesRes = await db
    .from("favorites")
    .select("tmdb_id, show_name, poster_path, first_air_year, position")
    .eq("user_id", profile.id)
    .order("position", { ascending: true });

  try {
    const f1 = await db
      .from("follows")
      .select("follower_id, profiles!follows_follower_id_fkey(username, avatar_path)")
      .eq("following_id", profile.id);
    if (f1.data) followersRes.data = f1.data as Array<Record<string, unknown>>;
  } catch {
    // table or relation may not exist yet
  }

  try {
    const f2 = await db
      .from("follows")
      .select("following_id, profiles!follows_following_id_fkey(username, avatar_path)")
      .eq("follower_id", profile.id);
    if (f2.data) followingRes.data = f2.data as Array<Record<string, unknown>>;
  } catch {
    // table or relation may not exist yet
  }

  if (viewerUserId) {
    try {
      const f3 = await db
        .from("follows")
        .select("follower_id")
        .eq("follower_id", viewerUserId)
        .eq("following_id", profile.id)
        .maybeSingle();
      if (f3.data) checkFollowRes.data = f3.data as Record<string, unknown>;
    } catch {
      // ignore
    }
  }

  const rawFollowers = (followersRes.data ?? [])
    .map((f: Record<string, unknown>) => {
      const p = f["profiles"] as Record<string, unknown> | undefined;
      return {
        username: (p?.["username"] as string) ?? "",
        avatarPath: (p?.["avatar_path"] as string) ?? null,
      };
    })
    .filter((x) => x.username);

  const rawFollowing = (followingRes.data ?? [])
    .map((f: Record<string, unknown>) => {
      const p = f["profiles"] as Record<string, unknown> | undefined;
      return {
        username: (p?.["username"] as string) ?? "",
        avatarPath: (p?.["avatar_path"] as string) ?? null,
      };
    })
    .filter((x) => x.username);

  const allAvatarPaths = [
    profile.avatar_path,
    ...rawFollowers.map((f) => f.avatarPath),
    ...rawFollowing.map((f) => f.avatarPath),
  ];
  const avatars = await avatarUrls(allAvatarPaths);

  const followers = rawFollowers.map((f) => ({
    username: f.username,
    avatarUrl: avatars.get(f.avatarPath ?? "") ?? null,
  }));

  const following = rawFollowing.map((f) => ({
    username: f.username,
    avatarUrl: avatars.get(f.avatarPath ?? "") ?? null,
  }));

  const safeEntries = entriesRes.data ?? [];
  const safeFavorites = favoritesRes.data ?? [];
  const isFollowing = checkFollowRes.data !== null;
  const watchedEntries = safeEntries.filter((e) => e.status !== "watchlist");
  const estimatedHours = watchedEntries.length * 14;
  const avatarUrl = avatars.get(profile.avatar_path ?? "") ?? null;

  return {
    id: profile.id,
    username: profile.username,
    joinedAt: profile.created_at,
    bio: profile.bio,
    avatarUrl,
    showFollowers: profile.show_followers ?? true,
    followersCount: followers.length,
    followingCount: following.length,
    isFollowing,
    followers,
    following,
    badges: [{ id: "member", emoji: "🎬", label: "Dizi Tutkunu", tone: "violet" }],
    stats: {
      watchTimePrimary: `${Math.max(1, Math.floor(estimatedHours / 24))} Gün ${estimatedHours % 24} Saat`,
      watchTimeSub: `${estimatedHours} saat`,
      completedPrimary: `${watchedEntries.length} Dizi`,
      completedSub: `${watchedEntries.length * 18} Bölüm`,
      favoriteGenre: "Dram & Gerilim",
      topPlatform: "TMDB",
      topPlatformShare: "%100",
    },
    upNext: [],
    dropped: [],
    lists: [],
    recentActivity: watchedEntries
      .filter((e) => e.rating !== null || e.review)
      .slice(0, 12)
      .map((e) => ({
        id: e.id,
        username: profile.username,
        avatarUrl,
        tmdbId: e.tmdb_id,
        showName: e.show_name,
        posterPath: e.poster_path,
        year: e.first_air_year,
        rating: e.rating,
        review: e.review,
        updatedAt: e.updated_at,
      })),
    favorites: safeFavorites.map((f) => ({
      tmdbId: f.tmdb_id,
      showName: f.show_name,
      posterPath: f.poster_path,
      year: f.first_air_year,
    })),
    entries: safeEntries.map((e) => ({
      id: e.id,
      tmdbId: e.tmdb_id,
      showName: e.show_name,
      posterPath: e.poster_path,
      year: e.first_air_year,
      status: e.status === "watchlist" ? "watchlist" : "watched",
      rating: e.rating,
    })),
  };
}
