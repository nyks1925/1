import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2, Search, Star, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import { Poster } from "@/components/poster";
import { TmdbNotice } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { searchOptions } from "@/lib/queries";
import { cn } from "@/lib/utils";

const DEBOUNCE_MS = 300;
const MAX_DROPDOWN_RESULTS = 8;

export function LiveSearchBar({
  initialQuery = "",
  variant = "compact",
  placeholder,
  ariaLabel = "Dizi ara",
  className,
}: {
  initialQuery?: string;
  variant?: "hero" | "compact";
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Sync input when URL search param changes externally (e.g. "Tüm Popüler Dizilere Dön")
  useEffect(() => {
    setText(initialQuery);
  }, [initialQuery]);

  // 300ms debounce before firing live TMDB query
  useEffect(() => {
    const trimmed = text.trim();
    if (trimmed.length < 2) {
      setDebouncedQuery("");
      setActiveIndex(-1);
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
      setActiveIndex(-1);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  // Close dropdown when clicking outside the search container
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, []);

  const queryEnabled = open && debouncedQuery.length >= 2;
  const searchQuery = useQuery({
    ...searchOptions(debouncedQuery),
    enabled: queryEnabled,
  });

  const results = (searchQuery.data?.results ?? []).slice(0, MAX_DROPDOWN_RESULTS);
  const error = searchQuery.data?.error ?? null;
  const errorMessage = searchQuery.data?.errorMessage ?? null;
  const trimmedText = text.trim();
  const isWaitingDebounce = trimmedText.length >= 2 && trimmedText !== debouncedQuery;
  const isSearching =
    open && trimmedText.length >= 2 && (isWaitingDebounce || searchQuery.isFetching);
  const showDropdown = open && trimmedText.length >= 2;

  const closeDropdown = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const target = activeIndex >= 0 ? results[activeIndex] : undefined;
    if (showDropdown && target) {
      closeDropdown();
      void navigate({ to: "/show/$id", params: { id: String(target.id) } });
      return;
    }
    closeDropdown();
    if (trimmedText.length >= 2) {
      void navigate({ to: "/search", search: { q: trimmedText } });
    } else {
      void navigate({ to: "/search", search: {} });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      closeDropdown();
      return;
    }
    if (!showDropdown || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    }
  };

  const isHero = variant === "hero";

  return (
    <div ref={containerRef} className={cn("relative w-full text-left", className)}>
      <form
        onSubmit={handleSubmit}
        role="search"
        className={cn("relative flex w-full items-center", !isHero && "gap-2")}
      >
        <div className="relative flex-1">
          <Search
            className={cn(
              "pointer-events-none absolute top-1/2 size-4 -translate-y-1/2",
              isHero ? "left-4 text-slate-400" : "left-3 text-muted-foreground",
            )}
            aria-hidden
          />
          <Input
            type="search"
            value={text}
            autoComplete="off"
            aria-label={ariaLabel}
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            placeholder={
              placeholder ??
              (isHero
                ? "Dizi ara (örn. Severance, Dark, The Bear)…"
                : "Dizi adı yaz (örn. Severance)…")
            }
            onFocus={() => {
              if (text.trim().length >= 2) setOpen(true);
            }}
            onChange={(e) => {
              const next = e.target.value;
              setText(next);
              setOpen(next.trim().length >= 2);
            }}
            onKeyDown={handleKeyDown}
            className={cn(
              "[&::-webkit-search-cancel-button]:hidden",
              isHero
                ? "h-12 w-full rounded-xl border-white/15 bg-white/[0.08] pl-11 pr-28 text-sm text-white placeholder:text-slate-300 backdrop-blur-md focus-visible:border-violet-400 focus-visible:ring-violet-500/40"
                : "h-10 border-white/10 bg-white/[0.04] pl-9 pr-10 text-sm text-white placeholder:text-slate-400 focus-visible:border-violet-400 focus-visible:ring-violet-500/40",
            )}
          />

          <div
            className={cn(
              "absolute top-1/2 flex -translate-y-1/2 items-center gap-1",
              isHero ? "right-[3.75rem]" : "right-2",
            )}
          >
            {isSearching && (
              <Loader2 className="size-4 animate-spin text-violet-300" aria-label="Aranıyor" />
            )}
            {text.length > 0 && !isSearching && (
              <button
                type="button"
                aria-label="Aramayı temizle"
                onClick={() => {
                  setText("");
                  setDebouncedQuery("");
                  closeDropdown();
                }}
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            )}
          </div>
        </div>

        <Button
          type="submit"
          size={isHero ? "sm" : "default"}
          variant={isHero ? "secondary" : "default"}
          className={cn(
            isHero
              ? "absolute right-1.5 h-9 rounded-lg bg-white/15 px-3 text-xs font-medium text-white hover:bg-white/25"
              : "bg-violet-600 text-white hover:bg-violet-500",
          )}
        >
          Ara
        </Button>
      </form>

      {showDropdown && (
        <div
          role="listbox"
          aria-label="Canlı arama sonuçları"
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-xl border border-white/12 bg-[#111520]/95 shadow-2xl shadow-black/70 backdrop-blur-xl"
        >
          {isSearching ? (
            <div className="flex items-center gap-2.5 px-4 py-3.5 text-sm text-slate-300">
              <Loader2 className="size-4 shrink-0 animate-spin text-violet-400" aria-hidden />
              <span>&ldquo;{trimmedText}&rdquo; aranıyor…</span>
            </div>
          ) : error ? (
            <div className="p-2.5">
              <TmdbNotice error={error} message={errorMessage} compact />
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-4 text-center text-sm text-slate-400">
              &ldquo;{debouncedQuery}&rdquo; için eşleşen dizi bulunamadı.
            </div>
          ) : (
            <>
              <ul className="max-h-[416px] divide-y divide-white/[0.06] overflow-y-auto py-1">
                {results.map((show, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <li key={show.id} role="option" aria-selected={isActive}>
                      <Link
                        to="/show/$id"
                        params={{ id: String(show.id) }}
                        onClick={closeDropdown}
                        onMouseEnter={() => setActiveIndex(index)}
                        className={cn(
                          "group flex items-center gap-3 px-3 py-2.5 transition-colors",
                          isActive ? "bg-white/[0.08]" : "hover:bg-white/[0.06]",
                        )}
                      >
                        <Poster
                          path={show.posterPath}
                          name={show.name}
                          size="w185"
                          className="w-10 shrink-0 rounded-md ring-white/10"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-slate-100 group-hover:text-violet-200">
                              {show.name}
                            </p>
                            {show.year && (
                              <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                                {show.year}
                              </span>
                            )}
                          </div>
                          {show.originalName && (
                            <p className="mt-0.5 truncate text-xs text-slate-400">
                              {show.originalName}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {typeof show.voteAverage === "number" && show.voteAverage > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/20 bg-amber-500/10 px-1.5 py-0.5 font-mono text-xs font-semibold text-amber-300 tabular-nums">
                              <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden />
                              {show.voteAverage.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <Link
                to="/search"
                search={{ q: debouncedQuery }}
                onClick={closeDropdown}
                className="flex items-center justify-between border-t border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-violet-300 transition-colors hover:bg-violet-500/15 hover:text-violet-200"
              >
                <span className="truncate">
                  &ldquo;{debouncedQuery}&rdquo; için tüm sonuçları gör
                </span>
                <ArrowRight className="size-3.5 shrink-0" aria-hidden />
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
