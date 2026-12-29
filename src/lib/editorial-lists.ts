import type { ProfileListSummary, ProfilePayload } from "./types";

export const EDITOR_USERNAME = "dizilogeditor";
export const EDITOR_DISPLAY_NAME = "Dizilog Editör";

export type ThematicListShow = {
  tmdbId: number;
  name: string;
  posterPath: string;
  year: number;
  note: string;
};

export type ThematicList = {
  id: string;
  title: string;
  description: string;
  curator: string;
  tag: string;
  filter: string;
  shows: ThematicListShow[];
};

const EDITOR_ALIASES = new Set([
  EDITOR_USERNAME,
  "dizilog_editor",
  "dizilog-editor",
  "dizilogeditör",
]);

export function isEditorUsername(value: string | undefined | null): boolean {
  if (!value) return false;
  return EDITOR_ALIASES.has(value.trim().toLowerCase());
}

export const THEMATIC_LISTS: ThematicList[] = [
  {
    id: "mini-diziler",
    title: "Hafta Sonu Bitirmelik Mini Diziler",
    description:
      "Tek oturuşta veya bir hafta sonunda eksiksiz biten, temposu hiç düşmeyen kısa başyapıtlar.",
    curator: EDITOR_DISPLAY_NAME,
    tag: "Kısa maraton",
    filter: "surukle",
    shows: [
      {
        tmdbId: 87108,
        name: "Chernobyl",
        posterPath: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
        year: 2019,
        note: "Beş bölümde tarihî bir felaketin insan hikâyesini nefes kesen bir gerginlikle anlatıyor.",
      },
      {
        tmdbId: 87739,
        name: "The Queen's Gambit",
        posterPath: "/zU0htwkhNvBQdVSIKB9s6hgVeFK.jpg",
        year: 2020,
        note: "Satranç tahtasındaki her hamleyi yüksek tempolu bir karakter dramasına çeviriyor.",
      },
      {
        tmdbId: 67070,
        name: "Fleabag",
        posterPath: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg",
        year: 2016,
        note: "Kısa iki sezonda keskin mizahla kalp kırıklığını ustalıkla harmanlıyor.",
      },
      {
        tmdbId: 93405,
        name: "Squid Game",
        posterPath: "/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg",
        year: 2021,
        note: "İlk bölümünden itibaren durmaksızın sonraki bölümü açtıran yüksek tansiyonlu gerilim.",
      },
    ],
  },
  {
    id: "zihin-yakan",
    title: "Zihin Yakan Bilimkurgu & Paralel Evrenler",
    description:
      "Zaman döngüleri, bellek oyunları ve her bölümde yeni bir teori üreten distopik dünyalar.",
    curator: EDITOR_DISPLAY_NAME,
    tag: "Bilimkurgu",
    filter: "zihin",
    shows: [
      {
        tmdbId: 70523,
        name: "Dark",
        posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
        year: 2017,
        note: "Üç sezona yayılan kusursuz zaman döngüsü kurgusu ve unutulmaz finali.",
      },
      {
        tmdbId: 95396,
        name: "Severance",
        posterPath: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
        year: 2022,
        note: "İş ve özel anıları birbirinden ayıran ürpertici ama büyüleyici bir ofis distopyası.",
      },
      {
        tmdbId: 125988,
        name: "Silo",
        posterPath: "/r2QXomqKjkKHVtYGGtkf2l2Y7go.jpg",
        year: 2023,
        note: "Yerin yüzlerce kat altındaki dev yapıda her kapının ardında yeni bir sır saklı.",
      },
      {
        tmdbId: 42009,
        name: "Black Mirror",
        posterPath: "/5UaYsGZOFhjFDwQh6GuLjjA1WlF.jpg",
        year: 2011,
        note: "Her bölümde teknolojinin insan doğasını nasıl sınadığını sorgulayan antoloji klasiği.",
      },
    ],
  },
  {
    id: "suc-polisiye",
    title: "Tek Nefeste Soluksuz Polisiye & Suç",
    description:
      "Ahlaki sınırları zorlayan anti-kahramanlar ve gerçekçi sokak dedektifliği hikâyeleri.",
    curator: EDITOR_DISPLAY_NAME,
    tag: "Suç & Polisiye",
    filter: "suc",
    shows: [
      {
        tmdbId: 1396,
        name: "Breaking Bad",
        posterPath: "/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
        year: 2008,
        note: "Televizyon tarihinin en kusursuz karakter dönüşümlerinden biri.",
      },
      {
        tmdbId: 60059,
        name: "Better Call Saul",
        posterPath: "/fC2HDm5t0kHl7mTm7jxMR31b7by.jpg",
        year: 2015,
        note: "Sabırlı anlatımı ve görsel diliyle gölgesinden çıkıp kendi zirvesine yerleşen devam hikâyesi.",
      },
      {
        tmdbId: 1438,
        name: "The Wire",
        posterPath: "/4lbclFySvugI51fwsyxBTOm4DqK.jpg",
        year: 2002,
        note: "Bir şehrin tüm kurumlarını sokaktan mahkeme salonuna gerçekçi bir gözle inceliyor.",
      },
      {
        tmdbId: 63351,
        name: "Narcos",
        posterPath: "/rTmal9fDbwh5F0waol2hq35U4ah.jpg",
        year: 2015,
        note: "Gerçek arşiv görüntüleri ve tempolu kurgusuyla kartel savaşlarının çarpıcı hikâyesi.",
      },
    ],
  },
  {
    id: "karanlik-gece",
    title: "Karanlık & Gizem Dolu Gece Atmosferleri",
    description:
      "Gece yarısı izlemeye uygun, psikolojik gerilimi ve karanlık sinematografisi güçlü yapımlar.",
    curator: EDITOR_DISPLAY_NAME,
    tag: "Gerilim & Gizem",
    filter: "karanlik",
    shows: [
      {
        tmdbId: 46648,
        name: "True Detective",
        posterPath: "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
        year: 2014,
        note: "Louisiana bataklıklarında felsefi diyaloglarla örülü büyüleyici bir cinayet soruşturması.",
      },
      {
        tmdbId: 67744,
        name: "Mindhunter",
        posterPath: "/fbKE87mojpIETWepSbD5Qt741fp.jpg",
        year: 2017,
        note: "David Fincher estetiğiyle suç psikolojisinin doğuşunu anlatan buz gibi bir atmosfer.",
      },
      {
        tmdbId: 62560,
        name: "Mr. Robot",
        posterPath: "/oKIBhzZzDX07SoE2bOLhq2EE8rf.jpg",
        year: 2015,
        note: "Paranoya, siber dünya ve kimlik çatışmalarını özgün kadrajlarla birleştiriyor.",
      },
      {
        tmdbId: 1405,
        name: "Dexter",
        posterPath: "/q8dWfc4JwQuv3HayIZeO84jAXED.jpg",
        year: 2006,
        note: "Miami güneşinin altında iki farklı hayatı dengelemeye çalışan unutulmaz bir anti-kahraman.",
      },
    ],
  },
  {
    id: "kafa-dagit",
    title: "İyi Hissettiren Zeki Komedi & Sitcomlar",
    description:
      "Sıcak ekip dinamiği, keskin diyaloglar ve günün yorgunluğunu alan keyifli bölümler.",
    curator: EDITOR_DISPLAY_NAME,
    tag: "Komedi",
    filter: "sitcom",
    shows: [
      {
        tmdbId: 97546,
        name: "Ted Lasso",
        posterPath: "/5fhZdwP1DVJ0FyVH6vrFdHwpXIn.jpg",
        year: 2020,
        note: "İyimserliği yapaylaşmadan ekrana taşıyan, kalbi en sıcak çağdaş komedi.",
      },
      {
        tmdbId: 2316,
        name: "The Office",
        posterPath: "/qWnJzyZhyy74gjpSjIXWmuk0ifX.jpg",
        year: 2005,
        note: "Gündelik ofis absürtlüklerini kültleşmiş anlara çeviren zamansız mockumentary.",
      },
      {
        tmdbId: 48891,
        name: "Brooklyn Nine-Nine",
        posterPath: "/hgRMSOt7a1b8qyQR68vUixJPang.jpg",
        year: 2013,
        note: "99. bölgedeki karakter kimyasıyla her bölümü enerji dolduran hızlı tempolu komedi.",
      },
      {
        tmdbId: 136315,
        name: "The Bear",
        posterPath: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
        year: 2022,
        note: "Mutfak kaosunun içinde dayanışma, tutku ve kara mizahı çarpıcı bir ritimle sunuyor.",
      },
    ],
  },
  {
    id: "tarihi-gercek",
    title: "Güç Savaşları & Tarihî Başyapıtlar",
    description:
      "Tarihî dönem atmosferi, taht entrikaları ve büyük aile imparatorluklarının perde arkası.",
    curator: EDITOR_DISPLAY_NAME,
    tag: "Tarih & Dram",
    filter: "tarihi",
    shows: [
      {
        tmdbId: 126308,
        name: "Shōgun",
        posterPath: "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
        year: 2024,
        note: "17. yüzyıl Japonyası'nda siyaset, sadakat ve strateji üzerine görkemli bir epik drama.",
      },
      {
        tmdbId: 65494,
        name: "The Crown",
        posterPath: "/1M876KPjulVwppEpldhdc8V4o68.jpg",
        year: 2016,
        note: "Modern İngiltere tarihini sarayın kapalı kapıları ardından incelikle işliyor.",
      },
      {
        tmdbId: 76331,
        name: "Succession",
        posterPath: "/7HW47XbkNQ5fiwQFYGWdw9gs144.jpg",
        year: 2018,
        note: "Medya imparatorluğu uğruna verilen acımasız aile savaşlarını jilet gibi diyaloglarla anlatıyor.",
      },
      {
        tmdbId: 1398,
        name: "The Sopranos",
        posterPath: "/rTc7ZXdroqjkKivFPvCPX0Ru7uw.jpg",
        year: 1999,
        note: "Modern dizi çağını başlatan, aile hayatıyla suç dünyasını aynı masaya oturtan başyapıt.",
      },
    ],
  },
];

export function getThematicList(id: string | undefined): ThematicList | null {
  if (!id) return null;
  return THEMATIC_LISTS.find((list) => list.id === id) ?? null;
}

export function getEditorProfileListSummaries(): ProfileListSummary[] {
  return THEMATIC_LISTS.map((list) => ({
    id: list.id,
    title: list.title,
    description: list.description,
    filter: list.filter,
    count: list.shows.length,
    posters: list.shows.map((show) => show.posterPath),
  }));
}

export function getEditorProfilePayload(): ProfilePayload {
  const allShows = THEMATIC_LISTS.flatMap((list) => list.shows);
  const uniqueShowsMap = new Map<number, ThematicListShow>();
  for (const show of allShows) {
    if (!uniqueShowsMap.has(show.tmdbId)) {
      uniqueShowsMap.set(show.tmdbId, show);
    }
  }
  const uniqueShows = [...uniqueShowsMap.values()];

  return {
    id: "demo-dizilogeditor",
    username: EDITOR_USERNAME,
    displayName: EDITOR_DISPLAY_NAME,
    isDemo: true,
    isPrivate: false,
    joinedAt: "2023-01-10T10:00:00.000Z",
    bio: "Dizilog'un resmî editör profili. Ruh hâline, türe ve hafta sonu maratonlarına göre özenle derlenen tematik dizi seçkileri.",
    avatarUrl: null,
    showFollowers: true,
    followersCount: 4820,
    followingCount: 12,
    isFollowing: false,
    followers: [
      { username: "zeynepsinema", avatarUrl: null },
      { username: "elif_s", avatarUrl: null },
      { username: "mert_k", avatarUrl: null },
      { username: "deniz_t", avatarUrl: null },
    ],
    following: [{ username: "zeynepsinema", avatarUrl: null }],
    badges: [
      { id: "editor-official", emoji: "✨", label: "Resmî Editör", tone: "violet" },
      {
        id: "curated-lists",
        emoji: "🎬",
        label: `${THEMATIC_LISTS.length} Tematik Liste`,
        tone: "amber",
      },
      {
        id: "curated-shows",
        emoji: "📺",
        label: `${uniqueShows.length} Seçkin Dizi`,
        tone: "indigo",
      },
    ],
    stats: {
      watchTimePrimary: "48 Gün 6 Saat",
      watchTimeSub: "1.158 saat",
      completedPrimary: `${uniqueShows.length} Dizi`,
      completedSub: `${THEMATIC_LISTS.length} Tematik Liste`,
      favoriteGenre: "Tüm Türler & Seçkiler",
      topPlatform: "Dizilog",
      topPlatformShare: "%100",
    },
    upNext: [],
    dropped: [],
    lists: getEditorProfileListSummaries(),
    recentActivity: [],
    favorites: [
      {
        tmdbId: 1396,
        showName: "Breaking Bad",
        posterPath: "/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
        year: 2008,
      },
      {
        tmdbId: 70523,
        showName: "Dark",
        posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
        year: 2017,
      },
      {
        tmdbId: 87108,
        showName: "Chernobyl",
        posterPath: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
        year: 2019,
      },
      {
        tmdbId: 1398,
        showName: "The Sopranos",
        posterPath: "/rTc7ZXdroqjkKivFPvCPX0Ru7uw.jpg",
        year: 1999,
      },
    ],
    entries: uniqueShows.map((show, idx) => ({
      id: `ed-${show.tmdbId}`,
      tmdbId: show.tmdbId,
      showName: show.name,
      posterPath: show.posterPath,
      year: show.year,
      status: "watched" as const,
      rating: idx % 2 === 0 ? 5 : 4.5,
    })),
  };
}
