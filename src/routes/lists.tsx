import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Compass, Layers, ListVideo, Sparkles, Star, Tv } from "lucide-react";
import { useState } from "react";

import { Poster } from "@/components/poster";
import { Button } from "@/components/ui/button";
import { MOOD_FILTERS } from "@/lib/discover";

export const Route = createFileRoute("/lists")({
  head: () => ({
    meta: [
      { title: "Detaylı Listeler ve Ruh Hâli Seçkileri — Dizilog" },
      {
        name: "description",
        content:
          "Editörlerin hazırladığı kapsamlı dizi kürasyonlarını incele ve ruh hâline göre izleyeceğin diziyi seç.",
      },
    ],
  }),
  component: ListsPage,
});

type MoodShowPick = {
  id: number;
  name: string;
  year: number;
  seasons: number;
  runtime: string;
  posterPath: string;
  reason: string;
};

const MOOD_DETAILS: Record<string, { subtitle: string; vibe: string; shows: MoodShowPick[] }> = {
  "kafa-dagit": {
    subtitle: "Ağır dramalardan uzak, temposu hafif ve yüz güldüren bölümler.",
    vibe: "Sıcak & Rahatlatıcı",
    shows: [
      {
        id: 97546,
        name: "Ted Lasso",
        year: 2020,
        seasons: 3,
        runtime: "34 dk",
        posterPath: "/5fhZdwP1DVJ0FyVH6vrFdHwpXIn.jpg",
        reason: "İyimserliği ve soyunma odası sıcaklığıyla anında moral yükseltir.",
      },
      {
        id: 2316,
        name: "The Office",
        year: 2005,
        seasons: 9,
        runtime: "22 dk",
        posterPath: "/qWnJzyZhyy74gjpSjIXWmuk0ifX.jpg",
        reason: "20 dakikalık bölümleriyle günün yorgunluğunu zahmetsizce alır.",
      },
      {
        id: 48891,
        name: "Brooklyn Nine-Nine",
        year: 2013,
        seasons: 8,
        runtime: "22 dk",
        posterPath: "/hgRMSOt7a1b8qyQR68vUixJPang.jpg",
        reason: "Hızlı espriler ve harika bir ekip kimyası arayanlar için birebir.",
      },
    ],
  },
  surukle: {
    subtitle: "Bir bölüm daha diyerek sabahlatan, temposu hiç düşmeyen seçkiler.",
    vibe: "Duraksız Maraton",
    shows: [
      {
        id: 1396,
        name: "Breaking Bad",
        year: 2008,
        seasons: 5,
        runtime: "47 dk",
        posterPath: "/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
        reason: "Her bölüm sonu bir sonrakini zorunlu kılan kusursuz gerilim kurgusu.",
      },
      {
        id: 136315,
        name: "The Bear",
        year: 2022,
        seasons: 3,
        runtime: "34 dk",
        posterPath: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
        reason: "Mutfak kaosunun ortasında nefes aldırmayan dinamik kurgu.",
      },
      {
        id: 94605,
        name: "Arcane",
        year: 2021,
        seasons: 2,
        runtime: "42 dk",
        posterPath: "/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg",
        reason: "Görsel gücü ve aksiyonuyla tek nefeste biten iki sezon.",
      },
    ],
  },
  zihin: {
    subtitle: "Bölüm bittikten sonra saatlerce teori kurduran katmanlı hikâyeler.",
    vibe: "Bulmaca & Teori",
    shows: [
      {
        id: 70523,
        name: "Dark",
        year: 2017,
        seasons: 3,
        runtime: "53 dk",
        posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
        reason: "Soy ağacı ve zaman döngülerini takip ederken not defteri isteyebilirsin.",
      },
      {
        id: 95396,
        name: "Severance",
        year: 2022,
        seasons: 2,
        runtime: "48 dk",
        posterPath: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
        reason: "İş ve özel hafızanın ayrıldığı gizemli ofis koridorlarında zihin oyunu.",
      },
      {
        id: 42009,
        name: "Black Mirror",
        year: 2011,
        seasons: 7,
        runtime: "55 dk",
        posterPath: "/5UaYsGZOFhjFDwQh6GuLjjA1WlF.jpg",
        reason: "Teknolojinin karanlık yanlarını her bölümde farklı bir senaryoyla sorgular.",
      },
    ],
  },
  duygu: {
    subtitle: "Karakterlerin iç dünyasına dokunan, derin ve unutulmaz insan hikâyeleri.",
    vibe: "Duygusal Derinlik",
    shows: [
      {
        id: 100088,
        name: "The Last of Us",
        year: 2023,
        seasons: 2,
        runtime: "56 dk",
        posterPath: "/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
        reason: "Kıyamet sonrası atmosferin içinde bağ kurma ve kayıp üzerine çok güçlü bölümler.",
      },
      {
        id: 67070,
        name: "Fleabag",
        year: 2016,
        seasons: 2,
        runtime: "27 dk",
        posterPath: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg",
        reason: "Kahkahaların arasına gizlenen yakıcı yalnızlık ve yas hissi.",
      },
      {
        id: 76331,
        name: "Succession",
        year: 2018,
        seasons: 4,
        runtime: "60 dk",
        posterPath: "/7HW47XbkNQ5fiwQFYGWdw9gs144.jpg",
        reason: "Güçlü görünen bir ailenin içindeki sevgi arayışının trajik portresi.",
      },
    ],
  },
  gercek: {
    subtitle: "Tarihe ve yakın geçmişe damga vuran gerçek olayların çarpıcı uyarlamaları.",
    vibe: "Gerçek Dosyalar",
    shows: [
      {
        id: 87108,
        name: "Chernobyl",
        year: 2019,
        seasons: 1,
        runtime: "64 dk",
        posterPath: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
        reason: "1986 felaketini tüm gerçekçiliği ve insan hikâyeleriyle anlatan başyapıt.",
      },
      {
        id: 67744,
        name: "Mindhunter",
        year: 2017,
        seasons: 2,
        runtime: "54 dk",
        posterPath: "/fbKE87mojpIETWepSbD5Qt741fp.jpg",
        reason: "FBI'ın davranış bilimleri biriminin kuruluşuna dayanan soğukkanlı anlatım.",
      },
      {
        id: 63351,
        name: "Narcos",
        year: 2015,
        seasons: 3,
        runtime: "49 dk",
        posterPath: "/rTmal9fDbwh5F0waol2hq35U4ah.jpg",
        reason: "Kolombiya kartellerinin yükselişi ve çöküşünün belgesel tadında draması.",
      },
    ],
  },
  karanlik: {
    subtitle: "Gece geç saatlere yakışan ağır atmosferli suç ve psikolojik gerilim dizileri.",
    vibe: "Gece Yarısı Modu",
    shows: [
      {
        id: 46648,
        name: "True Detective",
        year: 2014,
        seasons: 4,
        runtime: "58 dk",
        posterPath: "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
        reason: "Louisiana bataklıklarında geçen boğucu ve felsefi dedektiflik öyküsü.",
      },
      {
        id: 62560,
        name: "Mr. Robot",
        year: 2015,
        seasons: 4,
        runtime: "49 dk",
        posterPath: "/oKIBhzZzDX07SoE2bOLhq2EE8rf.jpg",
        reason: "Güvenilmez anlatıcı ve paranoyak siber dünya atmosferiyle benzersiz.",
      },
      {
        id: 1405,
        name: "Dexter",
        year: 2006,
        seasons: 8,
        runtime: "52 dk",
        posterPath: "/q8dWfc4JwQuv3HayIZeO84jAXED.jpg",
        reason: "Miami'nin güneşi altında gizlenen karanlık bir adalet anlayışı.",
      },
    ],
  },
  aile: {
    subtitle: "Salonda herkesle birlikte keyifle izlenebilecek sıcak ve sürükleyici yapımlar.",
    vibe: "Birlikte İzlemelik",
    shows: [
      {
        id: 97546,
        name: "Ted Lasso",
        year: 2020,
        seasons: 3,
        runtime: "34 dk",
        posterPath: "/5fhZdwP1DVJ0FyVH6vrFdHwpXIn.jpg",
        reason: "Her yaşa hitap eden kalp ısıtan bir dayanışma hikâyesi.",
      },
      {
        id: 66732,
        name: "Stranger Things",
        year: 2016,
        seasons: 4,
        runtime: "55 dk",
        posterPath: "/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
        reason: "80'ler nostaljisi ve arkadaşlık bağıyla ortak ekran keyfi.",
      },
      {
        id: 48891,
        name: "Brooklyn Nine-Nine",
        year: 2013,
        seasons: 8,
        runtime: "22 dk",
        posterPath: "/hgRMSOt7a1b8qyQR68vUixJPang.jpg",
        reason: "Kısa, eğlenceli ve temposu yüksek bölümlerle akşam neşesi.",
      },
    ],
  },
  "baska-dunya": {
    subtitle: "Farklı çağlara, uzak galaksilere ve bambaşka kurgusal evrenlere kaçış.",
    vibe: "Evren İnşası",
    shows: [
      {
        id: 83867,
        name: "Andor",
        year: 2022,
        seasons: 2,
        runtime: "45 dk",
        posterPath: "/59SVNwLfoMnZPPB6ukW6dlPxAdI.jpg",
        reason: "Yetişkin bir bilimkurgu evreninde devrim ve casusluk atmosferi.",
      },
      {
        id: 94605,
        name: "Arcane",
        year: 2021,
        seasons: 2,
        runtime: "42 dk",
        posterPath: "/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg",
        reason: "Steampunk şehirleri ve büyüleyici sanat yönetimi.",
      },
      {
        id: 125988,
        name: "Silo",
        year: 2023,
        seasons: 2,
        runtime: "49 dk",
        posterPath: "/r2QXomqKjkKHVtYGGtkf2l2Y7go.jpg",
        reason: "Kendi kurallarına sahip dev yeraltı şehrinin gizemi.",
      },
    ],
  },
  sitcom: {
    subtitle: "Kısa bölümler, unutulmaz replikler ve arka arkaya açmalık kahkaha.",
    vibe: "20 Dakikalık Neşe",
    shows: [
      {
        id: 2316,
        name: "The Office",
        year: 2005,
        seasons: 9,
        runtime: "22 dk",
        posterPath: "/qWnJzyZhyy74gjpSjIXWmuk0ifX.jpg",
        reason: "Dunder Mifflin ofisinin zamansız mizahı.",
      },
      {
        id: 48891,
        name: "Brooklyn Nine-Nine",
        year: 2013,
        seasons: 8,
        runtime: "22 dk",
        posterPath: "/hgRMSOt7a1b8qyQR68vUixJPang.jpg",
        reason: "Soğuk açılış sahneleri ve renkli karakterleriyle vazgeçilmez.",
      },
      {
        id: 67070,
        name: "Fleabag",
        year: 2016,
        seasons: 2,
        runtime: "27 dk",
        posterPath: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg",
        reason: "Kıvrak zekâlı İngiliz mizahının modern klasiği.",
      },
    ],
  },
  tarihi: {
    subtitle: "Taht entrikaları, dönem atmosferi ve tarihin dönüm noktaları.",
    vibe: "Dönem Atmosferi",
    shows: [
      {
        id: 126308,
        name: "Shōgun",
        year: 2024,
        seasons: 1,
        runtime: "60 dk",
        posterPath: "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
        reason: "Feodal Japonya'da güç dengeleri ve kusursuz prodüksiyon.",
      },
      {
        id: 65494,
        name: "The Crown",
        year: 2016,
        seasons: 6,
        runtime: "58 dk",
        posterPath: "/1M876KPjulVwppEpldhdc8V4o68.jpg",
        reason: "On yıllara yayılan tarihî krizler ve saray içi çatışmalar.",
      },
      {
        id: 87108,
        name: "Chernobyl",
        year: 2019,
        seasons: 1,
        runtime: "64 dk",
        posterPath: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
        reason: "1980'ler Sovyet atmosferini iliklerine kadar hissettiren yapım.",
      },
    ],
  },
  genclik: {
    subtitle: "Büyüme sancıları, dostluklar ve ilk büyük dönüm noktaları.",
    vibe: "Büyüme Hikâyeleri",
    shows: [
      {
        id: 66732,
        name: "Stranger Things",
        year: 2016,
        seasons: 4,
        runtime: "55 dk",
        posterPath: "/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
        reason: "Bisikletli çocukların unutulmaz arkadaşlık ve cesaret hikâyesi.",
      },
      {
        id: 87739,
        name: "The Queen's Gambit",
        year: 2020,
        seasons: 1,
        runtime: "56 dk",
        posterPath: "/zU0htwkhNvBQdVSIKB9s6hgVeFK.jpg",
        reason: "Genç bir dehanın tutku ve yalnızlıkla sınavı.",
      },
      {
        id: 136315,
        name: "The Bear",
        year: 2022,
        seasons: 3,
        runtime: "34 dk",
        posterPath: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
        reason: "Genç bir ekibin birlikte olgunlaşma ve ayakta kalma mücadelesi.",
      },
    ],
  },
  "gerilim-gecesi": {
    subtitle: "Işıkları kapatıp gerilim dozunu yükseltmek isteyenlere özel seçki.",
    vibe: "Nabız Yükselten",
    shows: [
      {
        id: 93405,
        name: "Squid Game",
        year: 2021,
        seasons: 2,
        runtime: "55 dk",
        posterPath: "/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg",
        reason: "Her oyunu yüksek tansiyonlu hayatta kalma gerilimi.",
      },
      {
        id: 46648,
        name: "True Detective",
        year: 2014,
        seasons: 4,
        runtime: "58 dk",
        posterPath: "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
        reason: "Tüyler ürperten suç dosyaları ve karanlık atmosfer.",
      },
      {
        id: 67744,
        name: "Mindhunter",
        year: 2017,
        seasons: 2,
        runtime: "54 dk",
        posterPath: "/fbKE87mojpIETWepSbD5Qt741fp.jpg",
        reason: "Zihin okuyan sorgu sahneleriyle sakin ama sarsıcı gerilim.",
      },
    ],
  },
  macera: {
    subtitle: "Yolculuklar, hayatta kalma mücadeleleri ve yüksek tempolu aksiyon.",
    vibe: "Yol & Macera",
    shows: [
      {
        id: 100088,
        name: "The Last of Us",
        year: 2023,
        seasons: 2,
        runtime: "56 dk",
        posterPath: "/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
        reason: "Kıta boyunca süren tehlikeli ve duygusal yolculuk.",
      },
      {
        id: 83867,
        name: "Andor",
        year: 2022,
        seasons: 2,
        runtime: "45 dk",
        posterPath: "/59SVNwLfoMnZPPB6ukW6dlPxAdI.jpg",
        reason: "Soygunlar, kaçışlar ve yüksek riskli görevler.",
      },
      {
        id: 126308,
        name: "Shōgun",
        year: 2024,
        seasons: 1,
        runtime: "60 dk",
        posterPath: "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
        reason: "Fırtınalı denizlerden samuray diyarlarına uzanan destan.",
      },
    ],
  },
};

type DetailedListCategory = "all" | "karakter" | "gerilim" | "bilimkurgu" | "mizah";

type DetailedListItem = {
  id: string;
  category: Exclude<DetailedListCategory, "all">;
  categoryLabel: string;
  title: string;
  curatorName: string;
  curatorUsername: string;
  showCount: number;
  totalHours: string;
  avgScore: string;
  editorialNote: string;
  filter: string;
  shows: {
    tmdbId: number;
    name: string;
    year: number;
    seasons: number;
    posterPath: string;
    note: string;
  }[];
};

const DETAILED_CURATED_LISTS: DetailedListItem[] = [
  {
    id: "karakter-donusumu",
    category: "karakter",
    categoryLabel: "Dram & Karakter",
    title: "Karakter Dönüşümünün Zirve Yaptığı Başyapıtlar",
    curatorName: "Dizilog Editörü Maya",
    curatorUsername: "editor_maya",
    showCount: 5,
    totalHours: "~245 saat",
    avgScore: "4.8",
    editorialNote:
      "İlk bölümde tanıdığımız karakterlerin sezonlar ilerledikçe aldığı kararlarla nasıl bambaşka birine dönüştüğünü ilmek ilmek işleyen yapımlar.",
    filter: "dram",
    shows: [
      {
        tmdbId: 1396,
        name: "Breaking Bad",
        year: 2008,
        seasons: 5,
        posterPath: "/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
        note: "Walter White'ın adım adım değişimi",
      },
      {
        tmdbId: 60059,
        name: "Better Call Saul",
        year: 2015,
        seasons: 6,
        posterPath: "/fC2HDm5t0kHl7mTm7jxMR31b7by.jpg",
        note: "Sabırla işlenmiş psikolojik derinlik",
      },
      {
        tmdbId: 1398,
        name: "The Sopranos",
        year: 1999,
        seasons: 6,
        posterPath: "/rTc7ZXdroqjkKivFPvCPX0Ru7uw.jpg",
        note: "Anti-kahraman anlatısının mihenk taşı",
      },
      {
        tmdbId: 76331,
        name: "Succession",
        year: 2018,
        seasons: 4,
        posterPath: "/7HW47XbkNQ5fiwQFYGWdw9gs144.jpg",
        note: "Güç hırsının aile içindeki yankıları",
      },
      {
        tmdbId: 136315,
        name: "The Bear",
        year: 2022,
        seasons: 3,
        posterPath: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
        note: "Yas ve mükemmeliyetçilik arasında sıkışan bir şef",
      },
    ],
  },
  {
    id: "kapali-dunyalar",
    category: "gerilim",
    categoryLabel: "Gerilim & Gizem",
    title: "Kapalı Dünyalar & Sistem İçi Gerilimler",
    curatorName: "Dizilog Editörü Zeytin",
    curatorUsername: "editor_zeytin",
    showCount: 4,
    totalHours: "~78 saat",
    avgScore: "4.7",
    editorialNote:
      "Dış dünyadan izole edilmiş kurallar, yeraltı sığınakları veya gizemli kurumlar içinde hayatta kalma ve gerçeği arama hikâyeleri.",
    filter: "zihin",
    shows: [
      {
        tmdbId: 95396,
        name: "Severance",
        year: 2022,
        seasons: 2,
        posterPath: "/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg",
        note: "Steril ofis koridorlarında büyük sır",
      },
      {
        tmdbId: 125988,
        name: "Silo",
        year: 2023,
        seasons: 2,
        posterPath: "/r2QXomqKjkKHVtYGGtkf2l2Y7go.jpg",
        note: "Yüzlerce kat yerin altında yasaklı sorular",
      },
      {
        tmdbId: 93405,
        name: "Squid Game",
        year: 2021,
        seasons: 2,
        posterPath: "/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg",
        note: "Acımasız bir düzenin allegorik oyunu",
      },
      {
        tmdbId: 66732,
        name: "Stranger Things",
        year: 2016,
        seasons: 4,
        posterPath: "/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
        note: "Küçük kasabada açılan paralel boyut kapısı",
      },
    ],
  },
  {
    id: "tek-sezon-kusursuz",
    category: "karakter",
    categoryLabel: "Tek Sezon & Antoloji",
    title: "Tek Sezonda Tamamlanan Kusursuz Hikâyeler",
    curatorName: "Dizilog Editörü Maya",
    curatorUsername: "editor_maya",
    showCount: 4,
    totalHours: "~36 saat",
    avgScore: "4.8",
    editorialNote:
      "Uzayan sezonlara boğulmadan, başı ve sonu net çizilmiş, sinema filmi kalitesinde kısa ve vurucu sezonlar.",
    filter: "gercek",
    shows: [
      {
        tmdbId: 87108,
        name: "Chernobyl",
        year: 2019,
        seasons: 1,
        posterPath: "/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
        note: "5 bölümde kusursuz gerilim ve tarih",
      },
      {
        tmdbId: 87739,
        name: "The Queen's Gambit",
        year: 2020,
        seasons: 1,
        posterPath: "/zU0htwkhNvBQdVSIKB9s6hgVeFK.jpg",
        note: "Satranç tahtasında nefes kesen yükseliş",
      },
      {
        tmdbId: 126308,
        name: "Shōgun",
        year: 2024,
        seasons: 1,
        posterPath: "/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg",
        note: "17. yüzyıl Japonya'sında politik satranç",
      },
      {
        tmdbId: 46648,
        name: "True Detective (1. Sezon)",
        year: 2014,
        seasons: 1,
        posterPath: "/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg",
        note: "8 bölümlük unutulmaz dedektiflik klasiği",
      },
    ],
  },
  {
    id: "zeka-ve-sistem",
    category: "gerilim",
    categoryLabel: "Suç & Zekâ Oyunları",
    title: "Sistem Eleştirisi & Siber Psikoloji Seçkisi",
    curatorName: "Dizilog Editörü Zeytin",
    curatorUsername: "editor_zeytin",
    showCount: 4,
    totalHours: "~126 saat",
    avgScore: "4.7",
    editorialNote:
      "Teknoloji, medya, suç ağları ve bürokrasinin bireyler üzerindeki etkisini sert ama sürükleyici bir dille inceleyen yapımlar.",
    filter: "suc",
    shows: [
      {
        tmdbId: 62560,
        name: "Mr. Robot",
        year: 2015,
        seasons: 4,
        posterPath: "/oKIBhzZzDX07SoE2bOLhq2EE8rf.jpg",
        note: "Kurgu ve gerçekliğin iç içe geçtiği hacker draması",
      },
      {
        tmdbId: 1438,
        name: "The Wire",
        year: 2002,
        seasons: 5,
        posterPath: "/4lbclFySvugI51fwsyxBTOm4DqK.jpg",
        note: "Bir şehrin tüm kurumlarına açılan gerçekçi pencere",
      },
      {
        tmdbId: 67744,
        name: "Mindhunter",
        year: 2017,
        seasons: 2,
        posterPath: "/fbKE87mojpIETWepSbD5Qt741fp.jpg",
        note: "Suç psikolojisinin temellerine yolculuk",
      },
      {
        tmdbId: 42009,
        name: "Black Mirror",
        year: 2011,
        seasons: 7,
        posterPath: "/5UaYsGZOFhjFDwQh6GuLjjA1WlF.jpg",
        note: "Yakın geleceğin teknolojik kâbusları",
      },
    ],
  },
  {
    id: "gorsel-evrenler",
    category: "bilimkurgu",
    categoryLabel: "Bilim Kurgu & Evren İnşası",
    title: "Dünya Kurulumuyla Hayran Bırakan Evrenler",
    curatorName: "Dizilog Editörü Maya",
    curatorUsername: "editor_maya",
    showCount: 4,
    totalHours: "~86 saat",
    avgScore: "4.8",
    editorialNote:
      "Her karesi özenle tasarlanmış, mitolojisi ve görsel yönetimiyle izleyiciyi tamamen başka bir atmosfere taşıyan yapımlar.",
    filter: "bilim-kurgu",
    shows: [
      {
        tmdbId: 94605,
        name: "Arcane",
        year: 2021,
        seasons: 2,
        posterPath: "/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg",
        note: "Her karesi tablo gibi işlenmiş animasyon şaheseri",
      },
      {
        tmdbId: 83867,
        name: "Andor",
        year: 2022,
        seasons: 2,
        posterPath: "/59SVNwLfoMnZPPB6ukW6dlPxAdI.jpg",
        note: "Bilimkurgu evreninde yetişkin politik gerilim",
      },
      {
        tmdbId: 70523,
        name: "Dark",
        year: 2017,
        seasons: 3,
        posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
        note: "Winden kasabasının kusursuz zaman mimarisi",
      },
      {
        tmdbId: 100088,
        name: "The Last of Us",
        year: 2023,
        seasons: 2,
        posterPath: "/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
        note: "Doğanın geri aldığı terk edilmiş şehirler",
      },
    ],
  },
  {
    id: "sicak-zeki-mizah",
    category: "mizah",
    categoryLabel: "Komedi & İyi His",
    title: "Zeki Diyaloglar & Sıcak Ekip Dinamiği",
    curatorName: "Dizilog Editörü Zeytin",
    curatorUsername: "editor_zeytin",
    showCount: 4,
    totalHours: "~165 saat",
    avgScore: "4.6",
    editorialNote:
      "Tekrar tekrar izlendiğinde bile güldüren, samimi karakter ilişkileri ve zekice yazılmış durum komedileri.",
    filter: "kafa-dagit",
    shows: [
      {
        tmdbId: 67070,
        name: "Fleabag",
        year: 2016,
        seasons: 2,
        posterPath: "/27vEYsRKa3eAniwmoccOoluEXQ1.jpg",
        note: "Kameraya dönüp konuşan unutulmaz anlatıcı",
      },
      {
        tmdbId: 97546,
        name: "Ted Lasso",
        year: 2020,
        seasons: 3,
        posterPath: "/5fhZdwP1DVJ0FyVH6vrFdHwpXIn.jpg",
        note: "Empati ve nezaketin komediyle buluşması",
      },
      {
        tmdbId: 2316,
        name: "The Office",
        year: 2005,
        seasons: 9,
        posterPath: "/qWnJzyZhyy74gjpSjIXWmuk0ifX.jpg",
        note: "Ofis yaşamının en komik belgesel parodisi",
      },
      {
        tmdbId: 48891,
        name: "Brooklyn Nine-Nine",
        year: 2013,
        seasons: 8,
        posterPath: "/hgRMSOt7a1b8qyQR68vUixJPang.jpg",
        note: "99. Bölge'nin enerjik ve sevgi dolu ekibi",
      },
    ],
  },
];

const CATEGORY_TABS: { id: DetailedListCategory; label: string }[] = [
  { id: "all", label: "Tüm Listeler" },
  { id: "karakter", label: "Dram & Karakter" },
  { id: "gerilim", label: "Suç & Gerilim" },
  { id: "bilimkurgu", label: "Bilim Kurgu & Evren" },
  { id: "mizah", label: "Komedi & İyi His" },
];

function ListsPage() {
  const [selectedMoodId, setSelectedMoodId] = useState<string>("kafa-dagit");
  const [selectedCategory, setSelectedCategory] = useState<DetailedListCategory>("all");

  const activeMoodFilter = MOOD_FILTERS.find((m) => m.id === selectedMoodId) ?? MOOD_FILTERS[0]!;
  const activeMoodDetail = MOOD_DETAILS[selectedMoodId] ?? MOOD_DETAILS["surukle"]!;

  const visibleLists = DETAILED_CURATED_LISTS.filter(
    (l) => selectedCategory === "all" || l.category === selectedCategory,
  );

  return (
    <div className="min-h-screen bg-[#0B0E14] pb-20 text-foreground">
      <div className="mx-auto max-w-6xl space-y-16 px-4 pt-10">
        {/* SAYFA BAŞLIĞI */}
        <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-xl sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-violet-600/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-amber-500/10 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
                <Layers className="size-4" aria-hidden />
                Kapsamlı Kürasyon &amp; Ruh Hâli Rehberi
              </div>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Detaylı Dizi Listeleri
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                Anasayfadaki özetlerden bağımsız olarak; tematik derinliği yüksek, izleme süresi
                hesaplanmış ve editör notlarıyla hazırlanmış kapsamlı dizi listelerini burada
                keşfedebilirsin.
              </p>
            </div>

            <Button
              asChild
              size="sm"
              className="shrink-0 gap-1.5 bg-violet-600 text-white hover:bg-violet-500"
            >
              <Link to="/search" search={{}}>
                <Compass className="size-4" aria-hidden />
                Tüm Dizileri Tara
              </Link>
            </Button>
          </div>
        </header>

        {/* BÖLÜM 1: RUH HÂLİNE GÖRE DİZİ SEÇENEKLERİ */}
        <section aria-labelledby="mood-finder-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <div className="flex items-center gap-2.5">
                <Sparkles className="size-5 text-amber-400" aria-hidden />
                <h2 id="mood-finder-heading" className="font-display text-2xl font-bold text-white">
                  Ruh Hâline Göre Dizi Seçenekleri
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-400">
                Şu an nasıl hissettiğini seç, sana en uygun dizi önerilerini anında gör.
              </p>
            </div>
          </div>

          {/* Ruh hali secim butonlari */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Ruh hâli seçimi">
            {MOOD_FILTERS.map((mood) => {
              const active = selectedMoodId === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedMoodId(mood.id)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
                    active
                      ? "border-violet-400/70 bg-violet-600 text-white shadow-md shadow-violet-950/60"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-violet-400/40 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  {mood.label}
                </button>
              );
            })}
          </div>

          {/* Secilen ruh haline gore detayli oneri paneli */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-300">
                  {activeMoodDetail.vibe}
                </span>
                <h3 className="mt-0.5 font-display text-xl font-bold text-white">
                  {activeMoodFilter.label}
                </h3>
                <p className="mt-1 text-sm text-slate-400">{activeMoodDetail.subtitle}</p>
              </div>

              <Link
                to="/search"
                search={{ filtre: activeMoodFilter.id }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-violet-500/35 bg-violet-500/15 px-4 py-2 text-xs font-semibold text-violet-200 transition-colors hover:bg-violet-500/25"
              >
                Bu moddaki tüm dizileri gör <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {activeMoodDetail.shows.map((show) => (
                <Link
                  key={`${selectedMoodId}-${show.id}`}
                  to="/show/$id"
                  params={{ id: String(show.id) }}
                  className="group flex gap-4 rounded-xl border border-white/10 bg-[#0B0E14]/65 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/50"
                >
                  <div className="w-20 shrink-0">
                    <Poster path={show.posterPath} name={show.name} size="w342" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-bold text-white group-hover:text-violet-300">
                      {show.name}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums">
                      {show.year} · {show.seasons} Sezon · {show.runtime}
                    </p>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-300">
                      {show.reason}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* BÖLÜM 2: DETAYLI KÜRASYON LİSTELERİ */}
        <section aria-labelledby="detailed-lists-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-3">
            <div>
              <div className="flex items-center gap-2.5">
                <ListVideo className="size-5 text-violet-400" aria-hidden />
                <h2
                  id="detailed-lists-heading"
                  className="font-display text-2xl font-bold text-white"
                >
                  Editör Kürasyonları &amp; Kapsamlı Listeler
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-400">
                Dizilog Editörü Maya ve Dizilog Editörü Zeytin tarafından detaylı izleme notlarıyla
                derlendi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="tablist">
              {CATEGORY_TABS.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-violet-600 text-white"
                        : "bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {visibleLists.map((list) => (
              <article
                key={list.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition-colors hover:border-violet-400/35"
              >
                <div>
                  {/* Ust bilgi satiri */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold uppercase tracking-wider text-violet-300">
                      {list.categoryLabel}
                    </span>
                    <div className="flex items-center gap-3 font-mono text-slate-400 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Tv className="size-3.5 text-violet-400" aria-hidden />
                        {list.showCount} dizi
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5 text-slate-400" aria-hidden />
                        {list.totalHours}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                        <Star className="size-3.5 fill-amber-300" aria-hidden />
                        {list.avgScore}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-white">{list.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {list.editorialNote}
                  </p>

                  {/* Listedeki diziler */}
                  <ul className="mt-5 space-y-2.5">
                    {list.shows.map((s, idx) => (
                      <li key={`${list.id}-${s.tmdbId}`}>
                        <Link
                          to="/show/$id"
                          params={{ id: String(s.tmdbId) }}
                          className="group flex items-center gap-3 rounded-xl border border-white/5 bg-[#0B0E14]/55 p-2.5 transition-colors hover:border-violet-400/45 hover:bg-[#0B0E14]/80"
                        >
                          <span className="w-5 shrink-0 text-center font-mono text-xs font-bold text-slate-500 tabular-nums">
                            {idx + 1}.
                          </span>
                          <div className="w-10 shrink-0">
                            <Poster path={s.posterPath} name={s.name} size="w185" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-2">
                              <p className="truncate text-sm font-semibold text-white group-hover:text-violet-300">
                                {s.name}
                              </p>
                              <span className="shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">
                                {s.year} · {s.seasons}S
                              </span>
                            </div>
                            <p className="truncate text-xs text-slate-400">{s.note}</p>
                          </div>
                          <ArrowRight
                            className="size-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-300"
                            aria-hidden
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Alt editor & kesfet satiri */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
                  <Link
                    to="/u/$username"
                    params={{ username: list.curatorUsername }}
                    className="inline-flex items-center gap-2 font-medium text-slate-200 transition-colors hover:text-violet-300"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-amber-500 text-[11px] font-bold text-white">
                      {list.curatorName.endsWith("Maya") ? "M" : "Z"}
                    </span>
                    {list.curatorName}
                  </Link>

                  <Link
                    to="/search"
                    search={{ filtre: list.filter }}
                    className="inline-flex items-center gap-1 font-semibold text-violet-400 transition-colors hover:text-violet-300"
                  >
                    Benzer dizileri keşfet <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
