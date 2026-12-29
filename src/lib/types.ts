export type TmdbError = "missing_key" | "unavailable" | "not_found";

export type TmdbSearchResult = {
  results: ShowSummary[];
  error: TmdbError | null;
  errorMessage?: string | null;
};

export type ShowSummary = {
  id: number;
  name: string;
  originalName?: string | null;
  posterPath: string | null;
  year: number | null;
  voteAverage?: number | null;
  overview: string;
};

export type TrendingShow = ShowSummary & {
  seasons: number;
  episodeRuntime: number;
  platform: string;
  voteAverage: number;
};

export type ShowDetails = ShowSummary & {
  backdropPath: string | null;
  seasons: number | null;
  genres: string[];
};

export type FeedItem = {
  id: string;
  username: string;
  displayName?: string | null;
  avatarUrl: string | null;
  tmdbId: number;
  showName: string;
  posterPath: string | null;
  year: number | null;
  rating: number | null;
  review: string | null;
  updatedAt: string;
  episodeCode?: string | null;
  containsSpoiler?: boolean;
  initialLikes?: number;
};

export type ProfileEntry = {
  id: string;
  tmdbId: number;
  showName: string;
  posterPath: string | null;
  year: number | null;
  status: "watched" | "watchlist";
  rating: number | null;
};

export type ProfileBadge = {
  id: string;
  emoji: string;
  label: string;
  tone: "indigo" | "amber" | "violet";
};

export type UpNextShow = {
  tmdbId: number;
  showName: string;
  posterPath: string | null;
  season: number;
  totalSeasons: number;
  episode: number;
  totalEpisodes: number;
  seasonEpisodes?: Record<number, number>;
  platform: string;
};

export type DroppedShow = {
  tmdbId: number;
  showName: string;
  posterPath: string | null;
  year: number | null;
  droppedAt: string;
  note: string;
};

export type ProfileListSummary = {
  id: string;
  title: string;
  description: string;
  filter: string;
  count: number;
  posters: string[];
};

export type ProfileMarathonStats = {
  watchTimePrimary: string;
  watchTimeSub: string;
  completedPrimary: string;
  completedSub: string;
  favoriteGenre: string;
  topPlatform: string;
  topPlatformShare: string;
};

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
  favorites: { tmdbId: number; showName: string; posterPath: string | null; year: number | null }[];
  entries: ProfileEntry[];
  badges: ProfileBadge[];
  stats: ProfileMarathonStats;
  upNext: UpNextShow[];
  dropped: DroppedShow[];
  lists: ProfileListSummary[];
  recentActivity: FeedItem[];
};

export function posterUrl(path: string | null, size: "w185" | "w342" | "w500" = "w342") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}

export function backdropUrl(path: string | null) {
  return path ? `https://image.tmdb.org/t/p/w1280${path}` : null;
}
