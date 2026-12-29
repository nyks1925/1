/** Allowed ratings: 1 to 5 in half-star steps. */
export const RATING_VALUES = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5] as const;

export function isValidRating(value: number): boolean {
  return Number.isFinite(value) && value >= 1 && value <= 5 && Number.isInteger(value * 2);
}

export function formatRating(value: number): string {
  return value.toLocaleString("tr-TR", { minimumFractionDigits: 0, maximumFractionDigits: 1 });
}

export type EntryStatus = "watched" | "watchlist";

/** A rating or review only belongs to a show marked as watched. */
export function normalizeEntry(input: {
  status: EntryStatus;
  rating: number | null;
  review: string;
}): { status: EntryStatus; rating: number | null; review: string | null } {
  if (input.status === "watchlist") return { status: "watchlist", rating: null, review: null };
  const review = input.review.trim();
  return {
    status: "watched",
    rating: input.rating !== null && isValidRating(input.rating) ? input.rating : null,
    review: review ? review.slice(0, 500) : null,
  };
}
