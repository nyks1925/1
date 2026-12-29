import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { INSTALL_HINT_KEY, shouldShowInstallHint } from "@/lib/install-hint";

/** Android's one-tap install event; not part of the DOM typings. */
type InstallPromptEvent = Event & { prompt: () => Promise<unknown> };

export function InstallHint() {
  const [platform, setPlatform] = useState<"ios" | "android" | null>(null);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.localStorage.getItem(INSTALL_HINT_KEY) !== null;
    } catch {
      return; // Without storage "only once" cannot be kept, so stay quiet.
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator && window.navigator.standalone === true);
    const userAgent = window.navigator.userAgent;
    if (!shouldShowInstallHint({ userAgent, standalone, seen })) return;

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    setPlatform(/Android/i.test(userAgent) ? "android" : "ios");
    try {
      window.localStorage.setItem(INSTALL_HINT_KEY, "1");
    } catch {
      // Storage is full or blocked for writing: the hint may show again.
    }
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!platform) return null;

  const close = () => setPlatform(null);

  return (
    <aside
      aria-label="Ana ekrana ekleme ipucu"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)_+_0.75rem)] z-40 mx-auto flex max-w-sm items-center gap-3 rounded-xl border border-border bg-popover/95 py-2 pl-3 pr-1 text-popover-foreground shadow-lg backdrop-blur"
    >
      <img src="/apple-touch-icon.png" alt="" className="size-8 shrink-0 rounded-lg" />
      <div className="min-w-0 flex-1 text-xs leading-snug">
        <p className="font-medium">Dizilog'u ana ekranına ekle</p>
        <p className="text-muted-foreground">
          {platform === "ios"
            ? "Safari'de Paylaş → Ana Ekrana Ekle"
            : installPrompt
              ? "Tek dokunuşla hızlıca aç"
              : "Menü ⋮ → Ana ekrana ekle"}
        </p>
      </div>
      {installPrompt && (
        <Button
          size="sm"
          className="shrink-0"
          onClick={() => {
            void installPrompt.prompt();
            close();
          }}
        >
          Ekle
        </Button>
      )}
      <Button variant="ghost" size="icon" className="shrink-0" aria-label="Kapat" onClick={close}>
        <X className="size-4" />
      </Button>
    </aside>
  );
}
