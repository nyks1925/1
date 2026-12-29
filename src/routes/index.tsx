import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  BookmarkPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flame,
  Heart,
  ListVideo,
  MessageSquare,
  Search,
  Sparkles,
  Star,
  Trophy,
  Tv,
  UserCheck,
  Users,
} from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

import heroBackdrop from "@/assets/images/dizilog_cozy_hero_1798500301745.jpg";
import { Poster } from "@/components/poster";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { Stars } from "@/components/stars";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/hooks/use-auth";
import { mutualActivitiesOptions, trendingOptions } from "@/lib/queries";

const TITLE = "Dizilog — Sosyal Dizi Günlüğü ve Keşif Platformu";
const DESCRIPTION =
  "Profilinde bölüm bölüm ilerlemeni takip et, favori dizilerini seç, izleme listeleri oluştur ve yorumlarını paylaş.";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(trendingOptions()),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: () => <RouteNotFound />,
});

const THEMATIC_LISTS = [
  {
    id: "mini-diziler",
    title: "Hafta Sonu Bitirmelik Mini Diziler",
    description:
      "Tek oturuşta veya bir hafta sonunda eksiksiz biten, temposu hiç düşmeyen kısa başyapıtlar.",
    curator: "Dizilog Editör",
    countLabel: "6 dizi · Kısa maraton",
    filter: "surukle",
    posters: [
      { name: "Chernobyl", path: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg" },
      { name: "The Queen's Gambit", path: "/zU0htwkhNvBQdVSIKB9s6hgVeFK.jpg" },
      { name: "Fleabag", path: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg" },
      { name: "Squid Game", path: "/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg" },
    ],
  },
  {
    id: "zihin-yakan",
    title: "Zihin Yakan Bilimkurgu & Paralel Evrenler",
    description:
      "Zaman döngüleri, bellek oyunları ve her bölümde yeni bir teori üreten distopik dünyalar.",
    curator: "Dizilog Editör",
    countLabel: "8 dizi · Bilimkurgu",
    filter: "zihin",
    posters: [
      { name: "Dark", path: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg" },
      { name: "Severance", path: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg" },
      { name: "Silo", path: "/r2QXomqKjkKHVtYGGtkf2l2Y7go.jpg" },
      { name: "Black Mirror", path: "/5UaYsGZOFhjFDwQh6GuLjjA1WlF.jpg" },
    ],
  },
  {
    id: "suc-polisiye",
    title: "Tek Nefeste Soluksuz Polisiye & Suç",
    description:
      "Ahlaki sınırları zorlayan anti-kahramanlar ve gerçekçi sokak dedektifliği hikâyeleri.",
    curator: "Dizilog Editör",
    countLabel: "9 dizi · Suç & Polisiye",
    filter: "suc",
    posters: [
      { name: "Breaking Bad", path: "/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg" },
      { name: "Better Call Saul", path: "/fC2HDm5t0kHl7mTm7jxMR31b7by.jpg" },
      { name: "The Wire", path: "/4lbclFySvugI51fwsyxBTOm4DqK.jpg" },
      { name: "Narcos", path: "/rTmal9fDbwh5F0waol2hq35U4ah.jpg" },
    ],
  },
  {
    id: "karanlik-gece",
    title: "Karanlık & Gizem Dolu Gece Atmosferleri",
    description:
      "Gece yarısı izlemeye uygun, psikolojik gerilimi ve karanlık sinematografisi güçlü yapımlar.",
    curator: "Dizilog Editör",
    countLabel: "10 dizi · Gerilim & Gizem",
    filter: "karanlik",
    posters: [
      { name: "True Detective", path: "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg" },
      { name: "Mindhunter", path: "/fbKE87mojpIETWepSbD5Qt741fp.jpg" },
      { name: "Mr. Robot", path: "/oKIBhzZzDX07SoE2bOLhq2EE8rf.jpg" },
      { name: "Dexter", path: "/q8dWfc4JwQuv3HayIZeO84jAXED.jpg" },
    ],
  },
  {
    id: "kafa-dagit",
    title: "İyi Hissettiren Zeki Komedi & Sitcomlar",
    description:
      "Sıcak ekip dinamiği, keskin diyaloglar ve günün yorgunluğunu alan keyifli bölümler.",
    curator: "Dizilog Editör",
    countLabel: "12 dizi · Komedi",
    filter: "sitcom",
    posters: [
      { name: "Ted Lasso", path: "/5fhZdwP1DVJ0FyVH6vrFdHwpXIn.jpg" },
      { name: "The Office", path: "/qWnJzyZhyy74gjpSjIXWmuk0ifX.jpg" },
      { name: "Brooklyn Nine-Nine", path: "/hgRMSOt7a1b8qyQR68vUixJPang.jpg" },
      { name: "The Bear", path: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg" },
    ],
  },
  {
    id: "tarihi-gercek",
    title: "Güç Savaşları & Tarihî Başyapıtlar",
    description:
      "Tarihî dönem atmosferi, taht entrikaları ve büyük aile imparatorluklarının perde arkası.",
    curator: "Dizilog Editör",
    countLabel: "7 dizi · Tarih & Dram",
    filter: "tarihi",
    posters: [
      { name: "Shōgun", path: "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg" },
      { name: "The Crown", path: "/1M876KPjulVwppEpldhdc8V4o68.jpg" },
      { name: "Succession", path: "/7HW47XbkNQ5fiwQFYGWdw9gs144.jpg" },
      { name: "The Sopranos", path: "/rTc7ZXdroqjkKivFPvCPX0Ru7uw.jpg" },
    ],
  },
];

const TOP_RATED_SHOWS = [
  {
    id: 1396,
    name: "Breaking Bad",
    posterPath: "/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
    year: 2008,
    score: "4.9",
    views: "1.240",
  },
  {
    id: 87108,
    name: "Chernobyl",
    posterPath: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
    year: 2019,
    score: "4.8",
    views: "1.085",
  },
  {
    id: 95396,
    name: "Severance",
    posterPath: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
    year: 2022,
    score: "4.8",
    views: "940",
  },
  {
    id: 94605,
    name: "Arcane",
    posterPath: "/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg",
    year: 2021,
    score: "4.7",
    views: "815",
  },
  {
    id: 70523,
    name: "Dark",
    posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    year: 2017,
    score: "4.7",
    views: "730",
  },
  {
    id: 1398,
    name: "The Sopranos",
    posterPath: "/rTc7ZXdroqjkKivFPvCPX0Ru7uw.jpg",
    year: 1999,
    score: "4.6",
    views: "645",
  },
];

const FEATURE_BUBBLES = [
  {
    id: "track",
    title: "Bölüm İlerlemeni Takip Et",
    kicker: "Profil Sekmesinde",
    description:
      "Profilindeki takip kartlarından ve izleme listendeki kutucuklardan izlediğin bölümleri işaretle.",
    icon: CheckCircle2,
    tone: "violet" as const,
  },
  {
    id: "favorites",
    title: "Favori Dizilerini Seç",
    kicker: "Kişisel Vitrin",
    description: "En sevdiğin başyapıtları profilinin vitrinine sabitle, izleme zevkini yansıt.",
    icon: Heart,
    tone: "amber" as const,
  },
  {
    id: "reviews",
    title: "Yorum Yap ve Paylaş",
    kicker: "Topluluk Akışı",
    description: "Bölümlere ve sezonlara yarım yıldız hassasiyetinde puan ver, düşüncelerini yaz.",
    icon: MessageSquare,
    tone: "violet" as const,
  },
  {
    id: "watchlist",
    title: "İzleme Listesi Oluştur",
    kicker: "Planla & Takibe Al",
    description:
      "Merak ettiğin dizileri listene kaydet, bitirdiğin bölümleri kutucuklara tıklayarak işaretle.",
    icon: BookmarkPlus,
    tone: "amber" as const,
  },
  {
    id: "stats",
    title: "Maraton İstatistikleri",
    kicker: "Kişisel Özet",
    description: "Toplam ekran süreni, bitirdiğin dizi sayısını ve dinamik favori türünü gör.",
    icon: BarChart3,
    tone: "violet" as const,
  },
  {
    id: "social",
    title: "Arkadaşlarınla Keşfet",
    kicker: "Sosyal Günlük",
    description: "Diğer dizi tutkunlarını takip et, yorumlarını beğen ve yeni diziler keşfet.",
    icon: Users,
    tone: "amber" as const,
  },
];

const RECENTLY_REVIEWED_SQUARES = [
  {
    id: 95396,
    name: "Severance",
    posterPath: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
    rating: "5.0",
    reviewer: "elif_s",
  },
  {
    id: 136315,
    name: "The Bear",
    posterPath: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
    rating: "4.5",
    reviewer: "mert_k",
  },
  {
    id: 70523,
    name: "Dark",
    posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    rating: "5.0",
    reviewer: "deniz_t",
  },
  {
    id: 126308,
    name: "Shōgun",
    posterPath: "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
    rating: "4.5",
    reviewer: "can_v",
  },
  {
    id: 94605,
    name: "Arcane",
    posterPath: "/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg",
    rating: "5.0",
    reviewer: "zeynepsinema",
  },
  {
    id: 100088,
    name: "The Last of Us",
    posterPath: "/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
    rating: "4.5",
    reviewer: "elif_s",
  },
  {
    id: 60059,
    name: "Better Call Saul",
    posterPath: "/fC2HDm5t0kHl7mTm7jxMR31b7by.jpg",
    rating: "5.0",
    reviewer: "mert_k",
  },
  {
    id: 46648,
    name: "True Detective",
    posterPath: "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
    rating: "4.5",
    reviewer: "deniz_t",
  },
  {
    id: 67070,
    name: "Fleabag",
    posterPath: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg",
    rating: "4.8",
    reviewer: "zeynepsinema",
  },
  {
    id: 125988,
    name: "Silo",
    posterPath: "/r2QXomqKjkKHVtYGGtkf2l2Y7go.jpg",
    rating: "4.3",
    reviewer: "can_v",
  },
  {
    id: 87108,
    name: "Chernobyl",
    posterPath: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
    rating: "5.0",
    reviewer: "elif_s",
  },
  {
    id: 67744,
    name: "Mindhunter",
    posterPath: "/fbKE87mojpIETWepSbD5Qt741fp.jpg",
    rating: "4.7",
    reviewer: "mert_k",
  },
];

function Index() {
  const { data: trending } = useSuspenseQuery(trendingOptions());
  const { user, username, loading } = useAuth();
  const { data: mutualActivities = [] } = useQuery(mutualActivitiesOptions(user?.id));
  const navigate = useNavigate();

  const [heroQuery, setHeroQuery] = useState("");
  const trendingTrackRef = useRef<HTMLUListElement>(null);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    if (q.length >= 2) {
      void navigate({ to: "/search", search: { q } });
    } else {
      void navigate({ to: "/search", search: {} });
    }
  };

  const scrollTrending = (direction: "left" | "right") => {
    const el = trendingTrackRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.78);
    el.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: "smooth",
    });
  };

  const profileTarget = username ?? "zeynepsinema";

  return (
    <div className="bg-[#0B0E14] text-foreground">
      {/* 1. HERO ALANI */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <img
            src={heroBackdrop}
            alt="Sıcak amber ışıklı, alacakaranlık şehir manzaralı rahat ev sineması köşesi"
            referrerPolicy="no-referrer"
            className="size-full object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0E14]/55 via-[#0B0E14]/70 to-[#0B0E14]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.18),transparent_62%)]" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center sm:py-24">
          <p className="text-xs font-medium tracking-wide text-violet-300 sm:text-sm">
            Sosyal dizi günlüğü ve keşif platformu
          </p>

          <h1
            className="mx-auto mt-3 max-w-3xl text-balance font-display font-bold tracking-tight text-white"
            style={{ fontSize: "clamp(2.25rem, 4.5vw, 3.75rem)", lineHeight: 1.08 }}
          >
            İzlediğin dizileri kaydet,{" "}
            <span className="bg-gradient-to-r from-violet-400 to-amber-400 bg-clip-text text-transparent">
              sezonları puanla
            </span>{" "}
            ve keşfet.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
            Favori dizilerini seç, kendi izleme listeni oluştur, yorumlarını paylaş ve profil
            sekmesinden bölüm ilerlemeni kolayca takip et.
          </p>

          {/* Instant Search + Primary CTA */}
          <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center">
            <form
              onSubmit={handleHeroSearch}
              role="search"
              className="relative flex flex-1 items-center"
            >
              <Search
                className="pointer-events-none absolute left-4 size-4 text-slate-400"
                aria-hidden
              />
              <Input
                type="search"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Dizi ara (örn. Severance, Dark, The Bear)…"
                aria-label="Anında dizi ara"
                className="h-12 w-full rounded-xl border-white/15 bg-white/[0.08] pl-11 pr-24 text-sm text-white placeholder:text-slate-300 backdrop-blur-md focus-visible:border-violet-400 focus-visible:ring-violet-500/40"
              />
              <Button
                type="submit"
                size="sm"
                variant="secondary"
                className="absolute right-1.5 h-9 rounded-lg bg-white/15 px-3 text-xs font-medium text-white hover:bg-white/25"
              >
                Ara
              </Button>
            </form>

            {!loading && !user ? (
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  asChild
                  size="lg"
                  variant="secondary"
                  className="h-12 rounded-xl border border-white/15 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20"
                >
                  <Link to="/auth" search={{ mode: "signin" }}>
                    Kullanıcı Girişi
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-900/40 hover:bg-violet-500"
                >
                  <Link to="/auth" search={{ mode: "signup" }}>
                    Üye Ol
                  </Link>
                </Button>
              </div>
            ) : (
              <Button
                asChild
                size="lg"
                className="h-12 shrink-0 rounded-xl bg-violet-600 px-6 text-sm font-semibold text-white shadow-lg shadow-violet-900/40 hover:bg-violet-500"
              >
                <Link to="/search" search={{}}>
                  Dizi Keşfet
                </Link>
              </Button>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-300">
            <span>Hızlı modlar:</span>
            <Link
              to="/search"
              search={{ filtre: "surukle" }}
              className="text-slate-200 underline-offset-4 transition-colors hover:text-amber-300 hover:underline"
            >
              Sürüklesin bitireyim
            </Link>
            <span aria-hidden>·</span>
            <Link
              to="/search"
              search={{ filtre: "zihin" }}
              className="text-slate-200 underline-offset-4 transition-colors hover:text-violet-300 hover:underline"
            >
              Zihnim yorulsun
            </Link>
            <span aria-hidden>·</span>
            <Link
              to="/search"
              search={{ filtre: "kafa-dagit" }}
              className="text-slate-200 underline-offset-4 transition-colors hover:text-amber-300 hover:underline"
            >
              Kafa dağıtmak istiyorum
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14">
        {/* 2. DİZİLOG'DA NELER YAPABİLİRSİN? — GİRİŞTE TREND OLAN DİZİLERİN HEMEN ÜZERİNDE */}
        <section aria-labelledby="bubbles-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="bubbles-heading" className="font-display text-2xl font-bold text-white">
                Dizilog&apos;da Neler Yapabilirsin?
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Bölüm takibi ve liste yönetimi profil sekmesinde seni bekliyor.
              </p>
            </div>
            <Link
              to="/u/$username"
              params={{ username: profileTarget }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-violet-500/35 bg-violet-500/15 px-4 py-2 text-xs font-semibold text-violet-200 transition-colors hover:bg-violet-500/25"
            >
              Profil Sekmesini Gör <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_BUBBLES.map((bubble) => {
              const Icon = bubble.icon;
              const isViolet = bubble.tone === "violet";
              return (
                <div
                  key={bubble.id}
                  className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${
                        isViolet
                          ? "bg-violet-500/20 text-violet-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      <Icon className="size-5" aria-hidden />
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        isViolet ? "text-violet-300" : "text-amber-300"
                      }`}
                    >
                      {bubble.kicker}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-base font-bold text-white">
                    {bubble.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    {bubble.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. TREND OLAN DİZİLER (SADECE YABANCI DİZİLER — SAĞA / SOLA KAYDIRMALI) */}
        <section id="trendler" aria-labelledby="trending-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <div className="flex items-center gap-2.5">
                <Flame className="size-5 text-amber-400" aria-hidden />
                <h2 id="trending-heading" className="font-display text-2xl font-bold text-white">
                  Trend Olan Diziler
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Yabancı dizilerden haftanın öne çıkanları — sağa ve sola kaydırarak keşfet.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollTrending("left")}
                  aria-label="Trend dizileri sola kaydır"
                  className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-violet-400/50 hover:bg-white/[0.08] hover:text-white"
                >
                  <ChevronLeft className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrending("right")}
                  aria-label="Trend dizileri sağa kaydır"
                  className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-violet-400/50 hover:bg-white/[0.08] hover:text-white"
                >
                  <ChevronRight className="size-4" aria-hidden />
                </button>
              </div>
              <Link
                to="/search"
                search={{}}
                className="ml-2 inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-violet-400 transition-colors hover:text-violet-300"
              >
                Tümünü keşfet <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>

          <ul
            ref={trendingTrackRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {trending.map((show, idx) => (
              <li key={show.id} className="w-[152px] shrink-0 snap-start sm:w-[170px] lg:w-[178px]">
                <Link
                  to="/show/$id"
                  params={{ id: String(show.id) }}
                  className="group relative block focus-visible:outline-none"
                >
                  <div className="relative overflow-hidden rounded-xl border border-white/10 transition-transform duration-200 group-hover:-translate-y-1 group-hover:border-violet-400/50">
                    <Poster
                      path={show.posterPath}
                      name={show.name}
                      size="w342"
                      priority={idx < 6}
                    />

                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/90 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                        {show.platform}
                      </span>
                      <div className="mt-1 flex items-center gap-1.5 font-mono text-xs text-slate-200 tabular-nums">
                        <Tv className="size-3 text-slate-400" aria-hidden />
                        <span>{show.seasons} Sezon</span>
                        <span aria-hidden>·</span>
                        <Clock className="size-3 text-slate-400" aria-hidden />
                        <span>{show.episodeRuntime} dk</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-1 font-mono text-xs font-semibold text-amber-400 tabular-nums">
                        <Star className="size-3 fill-amber-400" aria-hidden />
                        <span>{show.voteAverage}</span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-2 truncate text-sm font-semibold text-slate-100 transition-colors group-hover:text-violet-300">
                    {show.name}
                  </p>
                  <p className="font-mono text-xs text-slate-400 tabular-nums">
                    {show.year ?? "—"} · {show.platform}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. ÇEŞİTLENDİRİLMİŞ TEMATİK LİSTELER (TRENDLERİN ALTINA YAYILI — DİZİLOG EDİTÖR) */}
        <section id="listeler" aria-labelledby="thematic-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-3">
            <div>
              <div className="flex items-center gap-2.5">
                <ListVideo className="size-5 text-violet-400" aria-hidden />
                <h2 id="thematic-heading" className="font-display text-2xl font-bold text-white">
                  Tematik Listeler
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-400">
                Dizilog Editör tarafından özenle derlenen tür ve ruh hâli seçkileri.
              </p>
            </div>
            <Link
              to="/search"
              search={{}}
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-violet-400 transition-colors hover:text-violet-300"
            >
              Keşfete git <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {THEMATIC_LISTS.map((list) => (
              <li key={list.id}>
                <Link
                  to="/search"
                  search={{ filtre: list.filter }}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/45"
                >
                  <div>
                    <div className="grid grid-cols-4 gap-2">
                      {list.posters.map((item) => (
                        <Poster
                          key={`${list.id}-${item.name}`}
                          path={item.path}
                          name={item.name}
                          size="w342"
                          className="rounded-lg"
                        />
                      ))}
                    </div>

                    <h3 className="mt-4 font-display text-base font-bold text-white transition-colors group-hover:text-violet-300">
                      {list.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {list.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-2 font-medium text-white">
                      <span className="flex size-5 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-amber-500 text-[10px] font-bold text-white">
                        D
                      </span>
                      {list.curator}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {list.countLabel}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. SİTEDE EN ÇOK PUANLANAN DİZİLER ("DİZİLOG'DA NELER YAPABİLİRSİN?" ÜSTÜNDE) */}
        <section id="en-cok-puanlananlar" aria-labelledby="top-rated-heading">
          <div className="mb-6 flex items-end justify-between border-b border-white/10 pb-3">
            <div>
              <div className="flex items-center gap-2.5">
                <Trophy className="size-5 text-amber-400" aria-hidden />
                <h2 id="top-rated-heading" className="font-display text-2xl font-bold text-white">
                  Sitede En Çok Puanlanan Diziler
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-400">
                Topluluk puanları ve görüntülenme sayılarına göre öne çıkan başyapıtlar.
              </p>
            </div>
            <Link
              to="/search"
              search={{}}
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-violet-400 transition-colors hover:text-violet-300"
            >
              Listeye bak <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {TOP_RATED_SHOWS.map((show, idx) => (
              <li key={show.id}>
                <Link
                  to="/show/$id"
                  params={{ id: String(show.id) }}
                  className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/45"
                >
                  <div className="relative overflow-hidden rounded-xl">
                    <Poster path={show.posterPath} name={show.name} size="w342" />
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-1.5">
                    <p className="truncate text-sm font-semibold text-white transition-colors group-hover:text-amber-300">
                      <span className="mr-1.5 font-mono text-xs text-slate-400 tabular-nums">
                        #{idx + 1}
                      </span>
                      {show.name}
                    </p>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-400">
                      <Star className="size-3.5 fill-amber-400" aria-hidden />
                      {show.score}/5
                    </span>
                    <span aria-hidden className="text-slate-600">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      <Eye className="size-3.5 text-violet-400" aria-hidden />
                      {show.views}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. SİTEDE EN SON İNCELENEN DİZİLER — KÜÇÜK TATLI KARELER */}
        <section aria-labelledby="recently-reviewed-heading">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-violet-400" aria-hidden />
                <h2
                  id="recently-reviewed-heading"
                  className="font-display text-base font-bold text-white"
                >
                  Sitede En Son İncelenen Diziler
                </h2>
              </div>
              <span className="text-xs text-slate-400">Az önce yorumlandı</span>
            </div>

            <ul className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-12">
              {RECENTLY_REVIEWED_SQUARES.map((item) => (
                <li key={item.id}>
                  <Link
                    to="/show/$id"
                    params={{ id: String(item.id) }}
                    title={`${item.name} — ★ ${item.rating} (@${item.reviewer})`}
                    className="group block text-center focus-visible:outline-none"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-[#121622] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-violet-400/60">
                      <img
                        src={`https://image.tmdb.org/t/p/w342${item.posterPath}`}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0E14]/95 via-[#0B0E14]/60 to-transparent px-1.5 pb-1 pt-3">
                        <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold text-amber-300 tabular-nums">
                          <Star className="size-2.5 fill-amber-300" aria-hidden />
                          {item.rating}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1.5 truncate text-[11px] font-medium text-slate-300 group-hover:text-violet-300">
                      {item.name}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 7. TAKİPLEŞEN KULLANICILAR İÇİN KÜÇÜK SON AKTİVİTELER BÖLÜMÜ */}
        {user && mutualActivities.length > 0 && (
          <section
            aria-labelledby="mutual-activities-heading"
            className="rounded-2xl border border-violet-500/20 bg-white/[0.02] p-5 backdrop-blur-md"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="size-4 text-violet-400" aria-hidden />
                <h2
                  id="mutual-activities-heading"
                  className="font-display text-base font-bold text-white"
                >
                  Takipleştiklerinden Son Aktiviteler
                </h2>
              </div>
              <span className="text-xs text-slate-400">Karşılıklı takip ettiğin üyeler</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {mutualActivities.map((act) => (
                <Link
                  key={act.id}
                  to="/show/$id"
                  params={{ id: String(act.tmdbId) }}
                  className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B0E14]/60 p-3 transition-colors hover:border-violet-400/45"
                >
                  <div className="w-11 shrink-0">
                    <Poster path={act.posterPath} name={act.showName} size="w185" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-xs text-violet-300">
                      <UserAvatar
                        username={act.username}
                        url={act.avatarUrl}
                        className="size-4 text-[9px]"
                      />
                      <span className="truncate font-medium">@{act.username}</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-semibold text-white group-hover:text-violet-300">
                      {act.showName}
                    </p>
                    {act.rating !== null && <Stars value={act.rating} className="mt-0.5" />}
                    {act.review && (
                      <p className="mt-1 line-clamp-1 text-xs text-slate-400">{act.review}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
