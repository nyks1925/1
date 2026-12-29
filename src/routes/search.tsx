import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Shuffle, X } from "lucide-react";

import { LiveSearchBar } from "@/components/live-search-bar";
import { Poster } from "@/components/poster";
import { RouteError, RouteNotFound, TmdbNotice } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { findFilter, GENRE_FILTERS, MOOD_FILTERS, type DiscoverFilter } from "@/lib/discover";
import { discoverOptions, popularRandomOptions, searchOptions } from "@/lib/queries";

export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>): { q?: string; filtre?: string } => {
    const filtre = s["filtre"];
    if (typeof filtre === "string" && findFilter(filtre)) return { filtre };
    const raw = s["q"];
    // The router parses "24" or "1899" as numbers; both are real show names.
    const q = typeof raw === "string" ? raw : typeof raw === "number" ? String(raw) : "";
    return q.trim() ? { q: q.slice(0, 100) } : {};
  },
  loaderDeps: ({ search }) => ({ q: search.q ?? "", filtre: search.filtre ?? "" }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(resultOptions(deps.q, deps.filtre)),
  head: () => ({
    meta: [
      { title: "Dizi Keşfet — Dizilog" },
      {
        name: "description",
        content: "Dizilog'da rastgele popüler dizileri keşfet, ara ve puanla.",
      },
      { property: "og:title", content: "Dizi Keşfet — Dizilog" },
      {
        property: "og:description",
        content: "Dizilog'da rastgele popüler dizileri keşfet, ara ve puanla.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SearchPage,
  errorComponent: RouteError,
  notFoundComponent: () => <RouteNotFound />,
});

function resultOptions(q: string, filtre: string) {
  if (filtre) return discoverOptions(filtre);
  if (q.trim().length >= 2) return searchOptions(q);
  return popularRandomOptions();
}

function FilterRow({
  title,
  filters,
  selected,
}: {
  title: string;
  filters: DiscoverFilter[];
  selected: string;
}) {
  return (
    <div>
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      {/* One swipeable line on phones, so results stay in view. */}
      <ul className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {filters.map((f) => {
          const active = f.id === selected;
          return (
            <li key={f.id} className="shrink-0">
              <Button
                asChild
                size="sm"
                variant={active ? "default" : "secondary"}
                className="rounded-lg"
              >
                <Link to="/search" search={active ? {} : { filtre: f.id }} resetScroll={false}>
                  {f.label}
                </Link>
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchPage() {
  const { q = "", filtre = "" } = Route.useSearch();
  const { data } = useSuspenseQuery(resultOptions(q, filtre));
  const filter = findFilter(filtre);
  const queryClient = useQueryClient();

  const isDefaultDiscover = !filter && q.trim().length < 2;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            {filter ? (
              filter.label
            ) : q ? (
              <>
                <span className="text-muted-foreground">Arama:</span> {q}
              </>
            ) : (
              "Keşfet · Popüler Diziler"
            )}
          </h1>

          {isDefaultDiscover && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => queryClient.invalidateQueries({ queryKey: ["popular-random"] })}
              className="gap-1.5 border border-white/10 bg-white/[0.05] text-xs hover:bg-white/10"
            >
              <Shuffle className="size-3.5 text-violet-400" aria-hidden />
              Karıştır
            </Button>
          )}
        </div>

        <div className="w-full max-w-md">
          <LiveSearchBar initialQuery={q} variant="compact" />
          {data.error && (
            <div className="mt-2.5">
              <TmdbNotice error={data.error} message={data.errorMessage} compact />
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <FilterRow title="Tür" filters={GENRE_FILTERS} selected={filtre} />
        <FilterRow title="Ruh hâli" filters={MOOD_FILTERS} selected={filtre} />
        {(filter || q) && (
          <Button asChild variant="ghost" size="sm" className="-ml-3 text-muted-foreground">
            <Link to="/search" search={{}} resetScroll={false}>
              <X className="size-4" aria-hidden /> Tüm Popüler Dizilere Dön
            </Link>
          </Button>
        )}
      </div>

      <div className="mt-8">
        {data.results.length === 0 ? (
          !data.error && (
            <p className="text-muted-foreground">
              {filter ? "Şu an öneri bulunamadı." : "Bu isimde bir dizi bulunamadı."}
            </p>
          )
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5">
            {data.results.map((show, i) => (
              <li key={show.id}>
                <Link to="/show/$id" params={{ id: String(show.id) }} className="group block">
                  <Poster
                    path={show.posterPath}
                    name={show.name}
                    priority={i < 5}
                    className="transition-transform group-hover:-translate-y-1 group-hover:ring-violet-400"
                  />
                  <p className="mt-2 line-clamp-2 text-sm font-semibold text-slate-100 group-hover:text-violet-300">
                    {show.name}
                  </p>
                  {show.year && (
                    <p className="font-mono text-xs text-slate-400 tabular-nums">{show.year}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
