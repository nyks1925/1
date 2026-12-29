import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Bookmark, Check, Eye, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { StarPicker } from "@/components/stars";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { formatRating, normalizeEntry, type EntryStatus } from "@/lib/rating";
import type { ShowSummary } from "@/lib/types";

const REVIEW_MAX = 500;

export function EntryEditor({ show }: { show: ShowSummary }) {
  const { user, username, loading } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id;

  const [status, setStatus] = useState<EntryStatus | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [review, setReview] = useState("");

  const mine = useQuery({
    queryKey: ["my-entry", userId, show.id],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("entries")
        .select("status, rating, review")
        .eq("user_id", userId ?? "")
        .eq("tmdb_id", show.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const saved = mine.data;
  useEffect(() => {
    if (saved === undefined) return;
    setStatus(saved ? (saved.status === "watchlist" ? "watchlist" : "watched") : null);
    setRating(saved?.rating ?? null);
    setReview(saved?.review ?? "");
  }, [saved]);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["my-entry", userId, show.id] }),
      queryClient.invalidateQueries({ queryKey: ["feed"] }),
      queryClient.invalidateQueries({ queryKey: ["my-feed-entries"] }),
      queryClient.invalidateQueries({ queryKey: ["show-reviews", show.id] }),
      queryClient.invalidateQueries({ queryKey: ["profile"] }),
    ]);
  };

  const save = useMutation({
    mutationFn: async () => {
      if (!userId || !status) throw new Error("not ready");
      const entry = normalizeEntry({ status, rating, review });
      const { error } = await supabase.from("entries").upsert(
        {
          user_id: userId,
          tmdb_id: show.id,
          show_name: show.name,
          poster_path: show.posterPath,
          first_air_year: show.year,
          ...entry,
        },
        { onConflict: "user_id,tmdb_id" },
      );
      if (error) throw error;
      return entry;
    },
    onSuccess: async (entry) => {
      await refresh();
      toast.success(
        entry.status === "watched" && entry.review
          ? "Kaydedildi ve Sosyal Akış'ta paylaşıldı"
          : "Kaydedildi",
      );
    },
    onError: () => toast.error("Kaydedilemedi. Lütfen tekrar dene."),
  });

  const remove = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("not ready");
      const { error } = await supabase
        .from("entries")
        .delete()
        .eq("user_id", userId)
        .eq("tmdb_id", show.id);
      if (error) throw error;
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Listenden kaldırıldı");
    },
    onError: () => toast.error("Kaldırılamadı. Lütfen tekrar dene."),
  });

  if (loading) return <div className="h-40 rounded-lg border border-border bg-card" aria-hidden />;

  if (!user) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-center">
        <p className="font-medium">Bu diziyi puanlamak ister misin?</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Puan vermek, inceleme yazmak ve listene eklemek için giriş yap.
        </p>
        <Button asChild className="mt-4">
          <Link to="/auth">Giriş yap veya kayıt ol</Link>
        </Button>
      </div>
    );
  }

  const watchlist = status === "watchlist";
  const busy = save.isPending || remove.isPending;

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant={status === "watched" ? "default" : "secondary"}
          aria-pressed={status === "watched"}
          onClick={() => setStatus("watched")}
        >
          <Eye className="size-4" aria-hidden /> İzledim
        </Button>
        <Button
          type="button"
          variant={watchlist ? "default" : "secondary"}
          aria-pressed={watchlist}
          onClick={() => {
            setStatus("watchlist");
            setRating(null);
          }}
        >
          <Bookmark className="size-4" aria-hidden /> İzleme Listem
        </Button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <StarPicker
          value={rating}
          disabled={watchlist}
          onChange={(v) => {
            setRating(v);
            if (v !== null) setStatus("watched");
          }}
        />
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {watchlist
            ? "Puan vermek için İzledim'i seç"
            : rating !== null
              ? `${formatRating(rating)} / 5`
              : "Puan ver"}
        </span>
      </div>

      <div className="mt-4">
        <label htmlFor="review" className="sr-only">
          İnceleme
        </label>
        <Textarea
          id="review"
          value={review}
          disabled={watchlist}
          maxLength={REVIEW_MAX}
          rows={3}
          placeholder="Kısa bir inceleme yaz…"
          onChange={(e) => {
            setReview(e.target.value);
            if (e.target.value.trim()) setStatus("watched");
          }}
        />
        <p className="mt-1 text-right text-xs text-muted-foreground">
          {review.length}/{REVIEW_MAX}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="button" disabled={!status || busy} onClick={() => save.mutate()}>
          <Check className="size-4" aria-hidden /> {save.isPending ? "Kaydediliyor…" : "Kaydet"}
        </Button>
        {saved && (
          <Button type="button" variant="ghost" disabled={busy} onClick={() => remove.mutate()}>
            <Trash2 className="size-4" aria-hidden /> Kaldır
          </Button>
        )}
        {saved && username && (
          <Link
            to="/u/$username"
            params={{ username }}
            className="ml-auto text-sm text-muted-foreground hover:text-primary"
          >
            Profilimde gör
          </Link>
        )}
      </div>
    </div>
  );
}
