import { Link, useNavigate } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { Eye, EyeOff, Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Poster } from "@/components/poster";
import { Stars } from "@/components/stars";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/hooks/use-auth";
import type { FeedItem } from "@/lib/types";

export function FeedCard({
  item,
  showPoster = true,
  onLikeToggle,
}: {
  item: FeedItem;
  showPoster?: boolean;
  onLikeToggle?: (id: string, nextCount: number) => void;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const baseCount = item.initialLikes ?? (item.id.charCodeAt(0) % 12) + 3;
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(baseCount);
  const [spoilerOpen, setSpoilerOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const userKey = user?.id ?? "guest";
    const storedLiked = localStorage.getItem(`dizilog-like-u-${userKey}-${item.id}`);
    const storedCount = localStorage.getItem(`dizilog-like-count-${item.id}`);
    setLiked(Boolean(user && storedLiked === "true"));
    setLikeCount(storedCount !== null ? Number(storedCount) : baseCount);
  }, [user, item.id, baseCount]);

  const handleLike = () => {
    if (!user) {
      toast.info("Yorumları beğenmek için oturum açmalısın.");
      void navigate({ to: "/auth", search: { mode: "signin" } });
      return;
    }
    const nextLiked = !liked;
    const nextCount = nextLiked ? likeCount + 1 : Math.max(0, likeCount - 1);
    setLiked(nextLiked);
    setLikeCount(nextCount);
    localStorage.setItem(`dizilog-like-u-${user.id}-${item.id}`, String(nextLiked));
    localStorage.setItem(`dizilog-like-count-${item.id}`, String(nextCount));
    onLikeToggle?.(item.id, nextCount);
  };

  return (
    <article className="flex gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md transition-colors hover:border-white/15 sm:p-5">
      {showPoster && (
        <Link
          to="/show/$id"
          params={{ id: String(item.tmdbId) }}
          className="w-16 shrink-0 transition-transform duration-200 hover:-translate-y-0.5 sm:w-20"
        >
          <Poster path={item.posterPath} name={item.showName} size="w185" />
        </Link>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground sm:text-sm">
            <Link
              to="/u/$username"
              params={{ username: item.username }}
              className="flex items-center gap-2 font-medium text-foreground hover:text-primary"
            >
              <UserAvatar
                username={item.displayName ?? item.username}
                url={item.avatarUrl}
                className="size-6 text-xs"
              />
              {item.displayName ?? item.username}
            </Link>
            <span aria-hidden>·</span>
            <time dateTime={item.updatedAt} suppressHydrationWarning>
              {formatDistanceToNow(new Date(item.updatedAt), { addSuffix: true, locale: tr })}
            </time>
          </div>

          <div className="flex items-center gap-2">
            {item.episodeCode && (
              <span className="rounded-md border border-violet-500/30 bg-violet-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-violet-300 tabular-nums">
                {item.episodeCode}
              </span>
            )}
            {item.containsSpoiler && (
              <button
                type="button"
                onClick={() => setSpoilerOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-300 transition-colors hover:bg-amber-500/25"
              >
                {spoilerOpen ? (
                  <>
                    <EyeOff className="size-3" aria-hidden /> Spoilerı Gizle
                  </>
                ) : (
                  <>
                    <Eye className="size-3" aria-hidden /> Spoiler İçerir
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {showPoster && (
          <h3 className="mt-2 truncate font-display text-lg font-semibold text-foreground">
            <Link
              to="/show/$id"
              params={{ id: String(item.tmdbId) }}
              className="hover:text-primary"
            >
              {item.showName}
            </Link>
            {item.year && (
              <span className="ml-2 font-mono text-xs font-normal text-muted-foreground tabular-nums">
                {item.year}
              </span>
            )}
          </h3>
        )}

        {item.rating !== null && <Stars value={item.rating} className="mt-1.5" />}

        {item.review && (
          <div className="mt-2.5">
            {item.containsSpoiler && !spoilerOpen ? (
              <button
                type="button"
                onClick={() => setSpoilerOpen(true)}
                className="w-full rounded-lg border border-dashed border-amber-500/30 bg-amber-500/[0.05] px-4 py-3 text-left text-xs text-amber-200/90 transition-colors hover:bg-amber-500/10"
              >
                Bu yorum bölüm hakkında önemli gelişmeler içeriyor. Okumak için tıkla.
              </button>
            ) : (
              <p className="whitespace-pre-line break-words text-sm leading-relaxed text-foreground/85">
                {item.review}
              </p>
            )}
          </div>
        )}

        <div className="mt-3.5 flex items-center gap-3">
          <button
            type="button"
            onClick={handleLike}
            aria-pressed={liked}
            title={liked ? "Beğeniyi geri al" : "Yorumu beğen"}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors ${
              liked
                ? "border-amber-400/40 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white"
            }`}
            aria-label={liked ? "Beğeniyi geri al" : "Yorumu beğen"}
          >
            <Heart className={`size-3.5 ${liked ? "fill-current" : ""}`} aria-hidden />
            <span>{likeCount} beğeni</span>
            {liked && <span className="text-[11px] opacity-80">· Beğenildi</span>}
          </button>
        </div>
      </div>
    </article>
  );
}
