import { describe, expect, it } from "vitest";

import { addFavorite, removeFavorite, type FavoriteShow } from "@/lib/favorites";

const show = (tmdbId: number): FavoriteShow => ({
  tmdbId,
  showName: `Dizi ${tmdbId}`,
  posterPath: null,
  year: 2020,
});

describe("favourite shows", () => {
  it("holds at most five", () => {
    let list: FavoriteShow[] = [];
    for (let i = 1; i <= 7; i++) list = addFavorite(list, show(i));
    expect(list.map((f) => f.tmdbId)).toEqual([1, 2, 3, 4, 5]);
  });

  it("does not add the same show twice", () => {
    const list = addFavorite(addFavorite([], show(1)), show(1));
    expect(list).toHaveLength(1);
  });

  it("removes a show and keeps the order of the rest", () => {
    const list = removeFavorite([show(1), show(2), show(3)], 2);
    expect(list.map((f) => f.tmdbId)).toEqual([1, 3]);
  });
});
