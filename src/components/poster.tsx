import { Tv } from "lucide-react";
import { useState } from "react";

import { posterUrl } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Poster({
  path,
  name,
  size = "w342",
  priority = false,
  className,
}: {
  path: string | null;
  name: string;
  size?: "w185" | "w342" | "w500";
  priority?: boolean;
  className?: string;
}) {
  const src = posterUrl(path, size);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative aspect-[2/3] overflow-hidden rounded-lg bg-gradient-to-br from-violet-950/50 via-[#121622] to-amber-950/30 shadow-poster ring-1 ring-white/10",
        className,
      )}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={`${name} afişi`}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-white/[0.04] to-transparent p-3 text-center text-muted-foreground">
          <Tv className="size-6 text-violet-400/70" aria-hidden />
          <span className="line-clamp-3 font-display text-xs font-semibold text-foreground/85">
            {name}
          </span>
        </div>
      )}
    </div>
  );
}
