import { describe, expect, it } from "vitest";

import { findFilter, GENRE_FILTERS, MOOD_FILTERS } from "@/lib/discover";

describe("search page filters", () => {
  it("offers the genres and moods the owner listed", () => {
    expect(GENRE_FILTERS.map((f) => f.label)).toEqual([
      "Dram",
      "Komedi",
      "Suç",
      "Gerilim/Gizem",
      "Bilim Kurgu",
      "Fantastik",
      "Aksiyon & Macera",
      "Belgesel",
      "Animasyon",
    ]);
    expect(MOOD_FILTERS.map((f) => f.label)).toEqual([
      "Kafa dağıtmak istiyorum",
      "Sürüklesin bitireyim",
      "Zihnim yorulsun",
      "Ağlatsın/duygulandırsın",
      "Aileyle/rahat",
      "Gerçek hikâyeler",
      "Başka bir dünyaya kaç",
    ]);
  });

  it("finds a filter by its address name and ignores unknown ones", () => {
    expect(findFilter("fantastik")?.label).toBe("Fantastik");
    expect(findFilter("yok")).toBeUndefined();
  });
});
