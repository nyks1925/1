import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";

import { EntryEditor } from "@/components/entry-editor";
import { FeedCard } from "@/components/feed-card";
import { Poster } from "@/components/poster";
import { RouteError, RouteNotFound, TmdbNotice } from "@/components/route-states";
import { showOptions, showReviewsOptions } from "@/lib/queries";
import { backdropUrl, posterUrl } from "@/lib/types";

function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw notFound();
  return id;
}

export const Route = createFileRoute("/show/$id")({
  loader: async ({ context, params }) => {
    const id = parseId(params.id);
    const [data] = await Promise.all([
      context.queryClient.ensureQueryData(showOptions(id)),
      context.queryClient.ensureQueryData(showReviewsOptions(id)),
    ]);
    if (data.error === "not_found") throw notFound();
    return {
      name: data.show?.name ?? null,
      overview: data.show?.overview ?? "",
      poster: posterUrl(data.show?.posterPath ?? null, "w500"),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.name) {
      return { meta: [{ title: "Dizi — Dizilog" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.name} — Dizilog`;
    const description =
      loaderData.overview.slice(0, 155) || `${loaderData.name} için puanlar ve incelemeler.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "video.tv_show" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData.poster
          ? [
              { property: "og:image", content: loaderData.poster },
              { name: "twitter:image", content: loaderData.poster },
            ]
          : []),
      ],
    };
  },
  component: ShowPage,
  errorComponent: RouteError,
  notFoundComponent: () => <RouteNotFound title="Dizi bulunamadı" />,
});

function ShowPage() {
  const id = Number(Route.useParams().id);
  const { data } = useSuspenseQuery(showOptions(id));
  const { data: reviews } = useSuspenseQuery(showReviewsOptions(id));
  const show = data.show;

  if (!show) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <TmdbNotice error={data.error ?? "unavailable"} message={data.errorMessage} />
      </div>
    );
  }

  const backdrop = backdropUrl(show.backdropPath);
  const meta = [
    show.year ? String(show.year) : null,
    show.seasons ? `${show.seasons} sezon` : null,
    ...show.genres.slice(0, 3),
  ].filter((x): x is string => Boolean(x));

  return (
    <div>
      {backdrop && (
        <div className="relative h-56 overflow-hidden sm:h-80" aria-hidden>
          <img
            src={backdrop}
            alt=""
            fetchPriority="high"
            className="size-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-linear-to-t from-background via-background/40 to-transparent" />
        </div>
      )}
      <div
        className={`relative mx-auto grid max-w-5xl gap-8 px-4 pb-12 sm:grid-cols-[220px_minmax(0,1fr)] ${backdrop ? "-mt-24" : "pt-10"}`}
      >
        <Poster
          path={show.posterPath}
          name={show.name}
          size="w500"
          priority
          className="w-40 sm:w-full"
        />
        <div className="min-w-0">
          <h1 className="text-3xl font-bold sm:text-5xl">{show.name}</h1>
          {meta.length > 0 && (
            <p className="mt-2 text-sm text-muted-foreground">{meta.join(" · ")}</p>
          )}
          {show.overview && (
            <p className="mt-4 max-w-2xl leading-relaxed text-foreground/85">{show.overview}</p>
          )}

          <div className="mt-6 max-w-xl">
            <EntryEditor show={show} />
          </div>

          <section className="mt-10 max-w-2xl">
            <h2 className="border-b border-border pb-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Son puanlar ve incelemeler
            </h2>
            {reviews.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">
                Bu diziyi henüz kimse puanlamadı.
              </p>
            ) : (
              reviews.map((item) => <FeedCard key={item.id} item={item} showPoster={false} />)
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
