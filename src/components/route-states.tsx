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

export function TmdbNotice({ error }: { error: "missing_key" | "unavailable" | "not_found" }) {
  return (
    <div className="rounded-lg border border-border bg-card p-6 text-center">
      <p className="font-medium">
        {error === "missing_key"
          ? "Dizi araması henüz bağlanmadı"
          : "Dizi bilgileri şu an alınamıyor"}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {error === "missing_key"
          ? "Dizileri getirebilmek için TMDB anahtarının eklenmesi gerekiyor."
          : "Lütfen biraz sonra tekrar dene."}
      </p>
    </div>
  );
}
