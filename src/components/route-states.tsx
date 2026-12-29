import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Bu sayfa yüklenemedi</h1>
      <p className="mt-2 text-sm text-muted-foreground">Bir sorun oluştu. Lütfen tekrar dene.</p>
      <Button
        className="mt-6"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Tekrar dene
      </Button>
    </div>
  );
}

export function RouteNotFound({ title = "Sayfa bulunamadı" }: { title?: string }) {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="font-display text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Aradığın sayfa yok ya da taşınmış olabilir.
      </p>
      <Button asChild className="mt-6">
        <Link to="/">Ana sayfaya dön</Link>
      </Button>
    </div>
  );
}

export function TmdbNotice({
  error,
  message,
  compact = false,
}: {
  error: "missing_key" | "unavailable" | "not_found";
  message?: string | null | undefined;
  compact?: boolean;
}) {
  const title =
    error === "missing_key"
      ? "TMDB API anahtarı eksik"
      : error === "not_found"
        ? "TMDB'de içerik bulunamadı"
        : "Dizi arama API hatası";
  const detail =
    message ||
    (error === "missing_key"
      ? "Lütfen VITE_TMDB_API_KEY veya vite_tmdb_api_key ortam değişkenini ekleyip projeyi yeniden dağıt."
      : "TMDB API isteği başarısız oldu. Lütfen biraz sonra tekrar dene.");

  if (compact) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-left text-xs text-red-200"
      >
        <p className="font-semibold text-red-100">{title}</p>
        <p className="mt-0.5 leading-relaxed text-red-200/90">{detail}</p>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-left text-red-100 sm:p-6"
    >
      <p className="font-semibold">{title}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-red-200/90">{detail}</p>
    </div>
  );
}
