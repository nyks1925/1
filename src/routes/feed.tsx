import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageSquareHeart, Search, Sparkles } from "lucide-react";
import { useState } from "react";

import { FeedCard } from "@/components/feed-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { feedOptions } from "@/lib/queries";
import type { FeedItem } from "@/lib/types";

export const Route = createFileRoute("/feed")({
  loader: ({ context }) => context.queryClient.ensureQueryData(feedOptions()),
  head: () => ({
    meta: [
      { title: "Sosyal Akış — Dizilog" },
      {
        name: "description",
        content:
          "Dizilog üyelerinin dizilere ve bölümlere yaptığı değerlendirmeleri oku, yorumları beğen.",
      },
    ],
  }),
  component: SocialFeedPage,
});

const COMMUNITY_REVIEWS: FeedItem[] = [
  {
    id: "soc-rev-1",
    username: "editor_maya",
    displayName: "Dizilog Editörü Maya",
    avatarUrl: null,
    tmdbId: 95396,
    showName: "Severance",
    posterPath: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
    year: 2022,
    rating: 5,
    episodeCode: "S02E05",
    containsSpoiler: false,
    initialLikes: 24,
    review:
      "Koridor sahnelerindeki kamera açısı ve atmosfer dizinin temposunu bambaşka bir seviyeye taşıyor. Sezonun en çarpıcı bölümlerinden biri.",
    updatedAt: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
  },
  {
    id: "soc-rev-2",
    username: "editor_zeytin",
    displayName: "Dizilog Editörü Zeytin",
    avatarUrl: null,
    tmdbId: 70523,
    showName: "Dark",
    posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    year: 2017,
    rating: 5,
    episodeCode: "S03E08",
    containsSpoiler: false,
    initialLikes: 31,
    review:
      "Üç sezon boyunca bırakılan her küçük ipucunun finalde kusursuzca yerli yerine oturması muazzam. Bilimkurgu adına gerçek bir başyapıt.",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  },
  {
    id: "soc-rev-3",
    username: "mert_k",
    avatarUrl: null,
    tmdbId: 136315,
    showName: "The Bear",
    posterPath: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
    year: 2022,
    rating: 4.5,
    episodeCode: "S02E06",
    containsSpoiler: false,
    initialLikes: 19,
    review:
      "Kesintisiz mutfak gerilimi. Karakterlerin birbirinin sözünü keserek kurduğu diyaloglar insanı koltuğa çiviliyor, kurgu derslik.",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 9).toISOString(),
  },
  {
    id: "soc-rev-4",
    username: "elif_s",
    avatarUrl: null,
    tmdbId: 126308,
    showName: "Shōgun",
    posterPath: "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
    year: 2024,
    rating: 4.5,
    episodeCode: "S01E09",
    containsSpoiler: false,
    initialLikes: 15,
    review:
      "Tek bir kılıç çekmeden bölüm boyunca kurulan politik gerilim ve görsel yönetim büyüleyici.",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
  },
  {
    id: "soc-rev-5",
    username: "can_v",
    avatarUrl: null,
    tmdbId: 94605,
    showName: "Arcane",
    posterPath: "/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg",
    year: 2021,
    rating: 5,
    episodeCode: "S02E09",
    containsSpoiler: true,
    initialLikes: 22,
    review:
      "Jinx ve Vi arasındaki son yüzleşme görsel bir şölen olmasının yanında karakter gelişiminin en olgun noktasıydı.",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 21).toISOString(),
  },
  {
    id: "soc-rev-6",
    username: "seda_y",
    avatarUrl: null,
    tmdbId: 125988,
    showName: "Silo",
    posterPath: "/r2QXomqKjkKHVtYGGtkf2l2Y7go.jpg",
    year: 2023,
    rating: 4,
    episodeCode: "S01E10",
    containsSpoiler: false,
    initialLikes: 11,
    review:
      "Her bölümde yerin bir kat daha derinindeki gizeme yaklaşmak çok sürükleyici. Juliette karakteri diziyi tek başına sırtlıyor.",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
  },
];

type SortMode = "recent" | "likes" | "rating";

function SocialFeedPage() {
  const { data: liveFeed } = useSuspenseQuery(feedOptions());
  const { user, username, avatarUrl } = useAuth();
  const [sort, setSort] = useState<SortMode>("recent");
  const [filterText, setFilterText] = useState("");
  const [liveLikeCounts, setLiveLikeCounts] = useState<Record<string, number>>({});

  // Also load the signed-in user's own reviewed entries directly from Supabase so
  // they show up immediately even when server-side admin credentials are unavailable.
  const myReviewedQuery = useQuery({
    queryKey: ["my-feed-entries", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("entries")
        .select("id, tmdb_id, show_name, poster_path, first_air_year, rating, review, updated_at")
        .eq("user_id", user.id)
        .eq("status", "watched")
        .not("review", "is", null)
        .neq("review", "")
        .order("updated_at", { ascending: false })
        .limit(40);
      if (error || !data) return [];
      return data.filter((row) => Boolean(row.review?.trim()));
    },
  });

  const myFeedItems: FeedItem[] = user?.id
    ? (myReviewedQuery.data ?? []).map((row) => ({
        id: row.id,
        username: username || user.id,
        avatarUrl,
        tmdbId: row.tmdb_id,
        showName: row.show_name,
        posterPath: row.poster_path,
        year: row.first_air_year,
        rating: row.rating,
        review: row.review,
        updatedAt: row.updated_at,
      }))
    : [];

  // Only show entries that actually contain a review (star-only entries never appear in the feed).
  const dbReviewed = [...liveFeed, ...myFeedItems].filter((item) => Boolean(item.review?.trim()));
  const seen = new Set<string>();
  const uniqueDb = dbReviewed.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
  const merged = [...uniqueDb, ...COMMUNITY_REVIEWS.filter((c) => !seen.has(c.id))];

  const q = filterText.trim().toLowerCase();
  const filtered = merged.filter((item) => {
    if (!q) return true;
    return (
      item.showName.toLowerCase().includes(q) ||
      item.username.toLowerCase().includes(q) ||
      (item.displayName ?? "").toLowerCase().includes(q) ||
      (item.review ?? "").toLowerCase().includes(q)
    );
  });

  const sorted = filtered.slice().sort((a, b) => {
    if (sort === "likes") {
      const aLikes = liveLikeCounts[a.id] ?? a.initialLikes ?? 0;
      const bLikes = liveLikeCounts[b.id] ?? b.initialLikes ?? 0;
      return bLikes - aLikes;
    }
    if (sort === "rating") {
      return (b.rating ?? 0) - (a.rating ?? 0);
    }
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  return (
    <div className="min-h-screen bg-[#0B0E14] pb-16 text-foreground">
      <div className="mx-auto max-w-5xl px-4 pt-10">
        <header className="flex flex-col gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <MessageSquareHeart className="size-6 text-violet-400" aria-hidden />
              <h1 className="font-display text-3xl font-bold tracking-tight text-white">
                Sosyal Akış
              </h1>
            </div>
            <p className="mt-1.5 text-sm text-slate-400">
              Üyelerin dizilere bıraktığı puanları ve yorumları oku; beğendiğin yorumları kalple
              veya beğenini geri al.
            </p>
          </div>

          <Button
            asChild
            size="sm"
            className="shrink-0 gap-1.5 bg-violet-600 text-white hover:bg-violet-500"
          >
            <Link to="/search" search={{}}>
              <Sparkles className="size-4" aria-hidden />
              Dizi Bul &amp; Yorumla
            </Link>
          </Button>
        </header>

        {!user && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-500/25 bg-violet-500/[0.06] px-4 py-3 text-xs text-slate-200 sm:text-sm">
            <span>
              Yorumları beğenmek, beğenini geri almak ve kendi değerlendirmelerini paylaşmak için
              oturum aç.
            </span>
            <div className="flex items-center gap-2">
              <Link
                to="/auth"
                search={{ mode: "signin" }}
                className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/[0.1]"
              >
                OTURUM AÇ
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-violet-500"
              >
                HESAP OLUŞTUR
              </Link>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <Input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Dizi, üye veya yorum ara…"
              aria-label="Sosyal akışta ara"
              className="h-10 border-white/10 bg-white/[0.04] pl-9 text-sm text-white"
            />
          </div>

          <div
            className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1"
            role="tablist"
            aria-label="Akış sıralaması"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sort === "recent"}
              onClick={() => setSort("recent")}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                sort === "recent" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              En Yeni
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sort === "likes"}
              onClick={() => setSort("likes")}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                sort === "likes" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              En Çok Beğenilen
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sort === "rating"}
              onClick={() => setSort("rating")}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                sort === "rating" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              En Yüksek Puan
            </button>
          </div>
        </div>

        <div className="mt-6">
          {sorted.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] py-16 text-center">
              <p className="text-sm font-medium text-slate-300">
                Aramana uyan bir değerlendirme bulunamadı.
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2 text-violet-400"
                onClick={() => setFilterText("")}
              >
                Tüm yorumları göster
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {sorted.map((item) => (
                <FeedCard
                  key={item.id}
                  item={item}
                  onLikeToggle={(id, nextCount) =>
                    setLiveLikeCounts((prev) => ({ ...prev, [id]: nextCount }))
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
