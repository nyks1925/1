import { Star } from "lucide-react";
import { useState } from "react";

import { formatRating } from "@/lib/rating";
import { cn } from "@/lib/utils";

const FIVE = [1, 2, 3, 4, 5] as const;

/** Read-only stars; `value` may be a half step. */
export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`5 üzerinden ${formatRating(value)} yıldız`}
      className={cn("relative inline-flex shrink-0 align-middle", className)}
    >
      <span className="flex text-muted-foreground/30">
        {FIVE.map((n) => (
          <Star key={n} className="size-4 shrink-0" fill="currentColor" strokeWidth={0} />
        ))}
      </span>
      <span
        className="absolute inset-y-0 left-0 flex overflow-hidden text-star"
        style={{ width: `${(value / 5) * 100}%` }}
      >
        {FIVE.map((n) => (
          <Star key={n} className="size-4 shrink-0" fill="currentColor" strokeWidth={0} />
        ))}
      </span>
    </span>
  );
}

/** Star picker: 1 to 5 in half steps. Picking the current value clears it. */
export function StarPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = disabled ? 0 : (hover ?? value ?? 0);

  const half = (v: number, side: "left" | "right" | "full") => (
    <button
      key={v}
      type="button"
      disabled={disabled}
      aria-label={`${formatRating(v)} yıldız`}
      aria-pressed={value === v}
      onMouseEnter={() => setHover(v)}
      onFocus={() => setHover(v)}
      onBlur={() => setHover(null)}
      onClick={() => onChange(value === v ? null : v)}
      className={cn(
        "absolute inset-y-0 z-10 cursor-pointer rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed",
        side === "left" && "left-0 w-1/2",
        side === "right" && "right-0 w-1/2",
        side === "full" && "inset-x-0",
      )}
    />
  );

  return (
    <div
      role="group"
      aria-label="Puan"
      className={cn("inline-flex", disabled && "opacity-40")}
      onMouseLeave={() => setHover(null)}
    >
      {FIVE.map((n) => {
        const fill = shown >= n ? 100 : shown >= n - 0.5 ? 50 : 0;
        return (
          <span key={n} className="relative block size-10">
            <Star
              className="absolute inset-0 size-10 p-0.5 text-muted-foreground/30"
              fill="currentColor"
              strokeWidth={0}
            />
            <span
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{ width: `${fill}%` }}
            >
              <Star className="size-10 p-0.5 text-star" fill="currentColor" strokeWidth={0} />
            </span>
            {/* The lowest rating is 1, so the first star has no half step. */}
            {n === 1 ? half(1, "full") : [half(n - 0.5, "left"), half(n, "right")]}
          </span>
        );
      })}
    </div>
  );
}
