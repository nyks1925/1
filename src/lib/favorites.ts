export const MAX_FAVORITES = 5;

export type FavoriteShow = {
  tmdbId: number;
  showName: string;
  posterPath: string | null;
  year: number | null;
};

/** A member picks at most five favourite shows, each only once. */
export function addFavorite(list: FavoriteShow[], show: FavoriteShow): FavoriteShow[] {
  if (list.length >= MAX_FAVORITES) return list;
  if (list.some((f) => f.tmdbId === show.tmdbId)) return list;
  return [...list, show];
}

export function removeFavorite(list: FavoriteShow[], tmdbId: number): FavoriteShow[] {
  return list.filter((f) => f.tmdbId !== tmdbId);
}
