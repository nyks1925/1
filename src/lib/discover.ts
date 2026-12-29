// Genre and mood filters of the search page, and the TMDB discover query behind each.
export type DiscoverFilter = {
  id: string;
  label: string;
  query: Record<string, string>;
};

// News, reality and talk shows are never suggestions; anime has its own chip.
const NOT_SERIES = "10763,10764,10767";
const LIVE_ACTION = `16,${NOT_SERIES}`;
// TMDB has one "Sci-Fi & Fantasy" genre for series; these keywords tell the two apart.
const FANTASY_KEYWORDS = "2343|293198|177895|211227|234213";

const genre = (id: string, label: string, query: Record<string, string>): DiscoverFilter => ({
  id,
  label,
  query: { without_genres: LIVE_ACTION, ...query },
});

export const GENRE_FILTERS: DiscoverFilter[] = [
  genre("dram", "Dram", { with_genres: "18" }),
  genre("komedi", "Komedi", { with_genres: "35" }),
  genre("suc", "Suç", { with_genres: "80" }),
  genre("gerilim", "Gerilim/Gizem", { with_genres: "9648" }),
  genre("bilim-kurgu", "Bilim Kurgu", {
    with_genres: "10765",
    without_keywords: FANTASY_KEYWORDS,
  }),
  genre("fantastik", "Fantastik", { with_genres: "10765", with_keywords: FANTASY_KEYWORDS }),
  genre("aksiyon", "Aksiyon & Macera", { with_genres: "10759" }),
  genre("belgesel", "Belgesel", {
    with_genres: "99",
    without_genres: NOT_SERIES,
    "vote_count.gte": "50",
  }),
  genre("animasyon", "Animasyon", { with_genres: "16", without_genres: `10762,${NOT_SERIES}` }),
];

export const MOOD_FILTERS: DiscoverFilter[] = [
  genre("kafa-dagit", "Kafa dağıtmak istiyorum", {
    with_genres: "35",
    without_genres: `18,80,${LIVE_ACTION}`,
  }),
  genre("surukle", "Sürüklesin bitireyim", {
    with_genres: "80|9648|10759",
    "vote_average.gte": "8",
    "vote_count.gte": "500",
  }),
  // Psychological thriller, time travel, parallel world.
  genre("zihin", "Zihnim yorulsun", { with_keywords: "12565|4379|33465" }),
  genre("duygu", "Ağlatsın/duygulandırsın", {
    with_genres: "18",
    without_genres: `35,80,9648,10759,10765,${LIVE_ACTION}`,
    "vote_average.gte": "7.5",
  }),
  genre("aile", "Aileyle/rahat", {
    with_genres: "10751",
    without_genres: `80,10762,${NOT_SERIES}`,
  }),
  // Keyword "based on true story".
  genre("gercek", "Gerçek hikâyeler", { with_keywords: "9672", "vote_count.gte": "100" }),
  genre("baska-dunya", "Başka bir dünyaya kaç", {
    with_genres: "10765",
    with_keywords: `${FANTASY_KEYWORDS}|33465`,
  }),
  genre("sitcom", "Hafif & Eğlenceli (Sitcom)", {
    with_genres: "35",
    with_keywords: "9799|10287",
  }),
  genre("karanlik", "Karanlık & Gotik", {
    with_genres: "18|80|9648",
    with_keywords: "818|9882|33465",
  }),
  genre("tarihi", "Tarihi ve Dönem Dizileri", {
    with_genres: "10768",
    "vote_average.gte": "7.2",
  }),
  genre("genclik", "Gençlik & Okul Günleri", {
    with_genres: "18|35",
    with_keywords: "6149|10683",
  }),
  genre("gerilim-gecesi", "Korku & Gerilim Gecesi", {
    with_genres: "27|9648",
    "vote_count.gte": "50",
  }),
  genre("macera", "Hayatta Kalma & Macera", {
    with_genres: "10759",
    with_keywords: "282|10255",
  }),
];

export function findFilter(id: string): DiscoverFilter | undefined {
  return [...GENRE_FILTERS, ...MOOD_FILTERS].find((f) => f.id === id);
}
