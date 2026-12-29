import { Check, Palette } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { THEMES, useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export function ThemeSwitcher() {
  const { theme, setTheme, currentTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          aria-label={`Tema seç: ${currentTheme.label}`}
          className="h-8 shrink-0 gap-2 whitespace-nowrap rounded-lg border border-border bg-secondary/70 px-2.5 text-xs font-semibold text-foreground hover:bg-secondary"
        >
          <Palette className="size-3.5 text-primary" aria-hidden />
          <span
            className="size-2.5 rounded-full border border-foreground/25"
            style={{ backgroundColor: currentTheme.swatchAccent }}
            aria-hidden
          />
          <span className="hidden sm:inline">{currentTheme.label.replace(" Mod", "")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground">
          Görünüm Teması
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {THEMES.map((option) => {
          const active = option.id === theme;
          return (
            <DropdownMenuItem
              key={option.id}
              onSelect={() => setTheme(option.id)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg py-2",
                active && "bg-primary/10",
              )}
            >
              <span
                className="relative flex size-6 shrink-0 items-center justify-center rounded-full border border-foreground/20 shadow-inner"
                style={{ backgroundColor: option.swatchBg }}
                aria-hidden
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: option.swatchAccent }}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold text-foreground">{option.label}</span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {option.description}
                </span>
              </span>
              {active && <Check className="size-4 shrink-0 text-primary" aria-hidden />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
