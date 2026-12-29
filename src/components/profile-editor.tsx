import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Pencil, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Poster } from "@/components/poster";
import { TmdbNotice } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { addFavorite, MAX_FAVORITES, removeFavorite, type FavoriteShow } from "@/lib/favorites";
import { toSquareJpeg } from "@/lib/image";
import { searchOptions } from "@/lib/queries";

const BIO_MAX = 300;

function FavoritePicker({
  favorites,
  onPick,
}: {
  favorites: FavoriteShow[];
  onPick: (show: FavoriteShow) => void;
}) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 350);
    return () => clearTimeout(timer);
  }, [text]);

  const search = useQuery({ ...searchOptions(query), enabled: query.length >= 2 });
  const results = (search.data?.results ?? [])
    .filter((r) => !favorites.some((f) => f.tmdbId === r.id))
    .slice(0, 6);

  return (
    <div>
      <Label htmlFor="favorite-search" className="sr-only">
        Favori dizi ara
      </Label>
      <Input
        id="favorite-search"
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Eklemek için dizi ara…"
      />
      {query.length >= 2 && (
        <div className="mt-2 rounded-md border border-border">
          {search.isLoading ? (
            <p className="p-3 text-sm text-muted-foreground">Aranıyor…</p>
          ) : search.data?.error ? (
            <div className="p-2">
              <TmdbNotice error={search.data.error} message={search.data.errorMessage} compact />
            </div>
          ) : results.length === 0 ? (
            <p className="p-3 text-sm text-muted-foreground">Sonuç bulunamadı.</p>
          ) : (
            <ul className="max-h-56 overflow-y-auto">
              {results.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-accent"
                    onClick={() => {
                      onPick({
                        tmdbId: r.id,
                        showName: r.name,
                        posterPath: r.posterPath,
                        year: r.year,
                      });
                      setText("");
                      setQuery("");
                    }}
                  >
                    <Poster
                      path={r.posterPath}
                      name={r.name}
                      size="w185"
                      className="w-8 shrink-0"
                    />
                    <span className="min-w-0 flex-1 truncate">{r.name}</span>
                    {r.year && <span className="shrink-0 text-muted-foreground">{r.year}</span>}
                    <Plus className="size-4 shrink-0 text-primary" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export function ProfileEditor({
  username,
  bio: savedBio,
  avatarUrl: savedAvatarUrl,
  favorites: savedFavorites,
  showFollowers: savedShowFollowers,
}: {
  username: string;
  bio: string | null;
  avatarUrl: string | null;
  favorites: FavoriteShow[];
  showFollowers: boolean;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [bio, setBio] = useState("");
  const [favorites, setFavorites] = useState<FavoriteShow[]>([]);
  const [showFollowers, setShowFollowers] = useState(true);
  const [newAvatar, setNewAvatar] = useState<{ blob: Blob; preview: string } | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);

  // Start every edit from what is saved.
  useEffect(() => {
    if (!open) return;
    setBio(savedBio ?? "");
    setFavorites(savedFavorites);
    setShowFollowers(savedShowFollowers);
    setNewAvatar(null);
    setRemoveAvatar(false);
  }, [open, savedBio, savedFavorites, savedShowFollowers]);

  useEffect(() => {
    const preview = newAvatar?.preview;
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [newAvatar]);

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Lütfen bir resim dosyası seç.");
      return;
    }
    try {
      const blob = await toSquareJpeg(file);
      setNewAvatar({ blob, preview: URL.createObjectURL(blob) });
      setRemoveAvatar(false);
    } catch {
      toast.error("Bu resim okunamadı. Başka bir resim dene.");
    }
  };

  const save = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("not signed in");
      const userId = user.id;

      const { data: current, error: readError } = await supabase
        .from("profiles")
        .select("avatar_path")
        .eq("id", userId)
        .single();
      if (readError) throw readError;

      let avatarPath = current.avatar_path;
      if (newAvatar) {
        const path = `${userId}/${Date.now()}.jpg`;
        const { error } = await supabase.storage
          .from("avatars")
          .upload(path, newAvatar.blob, { contentType: "image/jpeg" });
        if (error) throw error;
        avatarPath = path;
      } else if (removeAvatar) {
        avatarPath = null;
      }

      const updatePayload: Record<string, unknown> = {
        bio: bio.trim() ? bio.trim().slice(0, BIO_MAX) : null,
        avatar_path: avatarPath,
        show_followers: showFollowers,
      };

      let { error: profileError } = await supabase
        .from("profiles")
        .update(updatePayload as never)
        .eq("id", userId);

      if (profileError && profileError.message.includes("show_followers")) {
        delete updatePayload["show_followers"];
        const retryRes = await supabase
          .from("profiles")
          .update(updatePayload as never)
          .eq("id", userId);
        profileError = retryRes.error;
      }
      if (profileError) throw profileError;

      if (current.avatar_path && current.avatar_path !== avatarPath) {
        await supabase.storage.from("avatars").remove([current.avatar_path]);
      }

      const rows = favorites.slice(0, MAX_FAVORITES).map((f, i) => ({
        user_id: userId,
        position: i + 1,
        tmdb_id: f.tmdbId,
        show_name: f.showName,
        poster_path: f.posterPath,
        first_air_year: f.year,
      }));
      if (rows.length > 0) {
        const { error } = await supabase
          .from("favorites")
          .upsert(rows, { onConflict: "user_id,position" });
        if (error) throw error;
      }
      const { error: trimError } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", userId)
        .gt("position", rows.length);
      if (trimError) throw trimError;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["profile"] }),
        queryClient.invalidateQueries({ queryKey: ["my-profile"] }),
        queryClient.invalidateQueries({ queryKey: ["feed"] }),
        queryClient.invalidateQueries({ queryKey: ["show-reviews"] }),
      ]);
      toast.success("Profilin güncellendi");
      setOpen(false);
    },
    onError: () => toast.error("Profil kaydedilemedi. Lütfen tekrar dene."),
  });

  const shownAvatar = newAvatar?.preview ?? (removeAvatar ? null : savedAvatarUrl);
  const full = favorites.length >= MAX_FAVORITES;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          <Pencil className="size-4" aria-hidden /> Profili düzenle
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Profili düzenle</DialogTitle>
          <DialogDescription>
            Profil resmini, biyografini, favori dizilerini ve gizlilik ayarlarını buradan
            değiştirebilirsin.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-4">
          <UserAvatar username={username} url={shownAvatar} className="size-20 text-3xl" />
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Profil resmi seç"
              onChange={(e) => {
                void pickFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInput.current?.click()}
            >
              <Camera className="size-4" aria-hidden /> Resim seç
            </Button>
            {shownAvatar && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setNewAvatar(null);
                  setRemoveAvatar(true);
                }}
              >
                Resmi kaldır
              </Button>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="bio">Biyografi</Label>
          <Textarea
            id="bio"
            className="mt-1.5"
            rows={3}
            maxLength={BIO_MAX}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Kendinden ve izleme zevkinden bahset…"
          />
          <p className="mt-1 text-right text-xs text-muted-foreground">
            {bio.length}/{BIO_MAX}
          </p>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <Label htmlFor="show-followers" className="text-sm font-medium">
              Takipçi listesini göster
            </Label>
            <p className="text-xs text-muted-foreground">
              Diğer kullanıcılar takipçi ve takip edilen listelerini görebilsin.
            </p>
          </div>
          <input
            id="show-followers"
            type="checkbox"
            checked={showFollowers}
            onChange={(e) => setShowFollowers(e.target.checked)}
            className="size-4 accent-primary"
          />
        </div>

        <div>
          <p className="text-sm font-medium">
            Favori diziler{" "}
            <span className="font-normal text-muted-foreground">
              ({favorites.length}/{MAX_FAVORITES})
            </span>
          </p>
          <ul className="mt-2 grid grid-cols-5 gap-2">
            {Array.from({ length: MAX_FAVORITES }, (_, i) => {
              const fav = favorites[i];
              return (
                <li key={fav ? fav.tmdbId : `empty-${i}`} className="relative">
                  {fav ? (
                    <>
                      <Poster path={fav.posterPath} name={fav.showName} size="w185" />
                      <button
                        type="button"
                        aria-label={`${fav.showName} dizisini favorilerden çıkar`}
                        className="absolute -right-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-sm"
                        onClick={() => setFavorites((list) => removeFavorite(list, fav.tmdbId))}
                      >
                        <X className="size-3.5" aria-hidden />
                      </button>
                    </>
                  ) : (
                    <div className="flex aspect-[2/3] items-center justify-center rounded-md border border-dashed border-border text-muted-foreground">
                      <Plus className="size-4" aria-hidden />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-3">
            {full ? (
              <p className="text-sm text-muted-foreground">
                Beş favorin dolu. Yenisini eklemek için birini çıkar.
              </p>
            ) : (
              <FavoritePicker
                favorites={favorites}
                onPick={(show) => setFavorites((list) => addFavorite(list, show))}
              />
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Vazgeç
          </Button>
          <Button type="button" disabled={save.isPending} onClick={() => save.mutate()}>
            {save.isPending ? "Kaydediliyor…" : "Kaydet"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
