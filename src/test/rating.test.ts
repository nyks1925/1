import { describe, expect, it } from "vitest";

import { isValidRating, normalizeEntry } from "@/lib/rating";

describe("rating rules", () => {
  it("accepts 1 to 5 including half stars", () => {
    for (const v of [1, 1.5, 2.5, 3, 4.5, 5]) expect(isValidRating(v)).toBe(true);
  });

  it("rejects values outside 1-5 or not on a half step", () => {
    for (const v of [0, 0.5, 5.5, 6, 3.2, Number.NaN]) expect(isValidRating(v)).toBe(false);
  });

  it("drops rating and review for watchlist shows", () => {
    expect(normalizeEntry({ status: "watchlist", rating: 4.5, review: "harika" })).toEqual({
      status: "watchlist",
      rating: null,
      review: null,
    });
  });

  it("keeps rating and trimmed review for watched shows", () => {
    expect(normalizeEntry({ status: "watched", rating: 3.5, review: "  iyi  " })).toEqual({
      status: "watched",
      rating: 3.5,
      review: "iyi",
    });
  });
});
