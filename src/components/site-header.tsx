import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogIn, LogOut, User, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export function Logo() {
  return (
    <Link
      to="/"
      className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
      aria-label="Dizilog ana sayfa"
    >
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <defs>
          <linearGradient id="dizilog-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="8" fill="url(#dizilog-grad)" />
        <path
          fill="#0B0E14"
          fillRule="evenodd"
          d="M9 7h7a9 9 0 0 1 0 18H9zm4.5 4.2v9.6H16a4.8 4.8 0 0 0 0-9.6z"
        />
      </svg>
      <span className="font-display text-xl font-bold tracking-tight text-foreground">Dizilog</span>
    </Link>
  );
}

function AccountControl() {
  const { user, username, avatarUrl, loading } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  if (loading || !user) return null;

  const signOut = async () => {
    await queryClient.cancelQueries();
    await supabase.auth.signOut();
    queryClient.removeQueries({ queryKey: ["my-entry"] });
    queryClient.removeQueries({ queryKey: ["my-profile"] });
    void navigate({ to: "/", replace: true });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          size="sm"
          className="max-w-44 shrink-0 gap-2 whitespace-nowrap border border-white/10 bg-white/[0.05] hover:bg-white/[0.1]"
        >
          <UserAvatar
            username={username ?? user.email ?? "?"}
            url={avatarUrl}
            className="size-5 text-xs"
          />
          <span className="truncate">{username ?? "Hesabım"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem asChild>
          <Link to="/u/$username" params={{ username: username || user.id }}>
            <User className="size-4" aria-hidden /> Profilim
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void signOut()}>
          <LogOut className="size-4" aria-hidden /> Çıkış yap
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const NAV_LINK_CLASS =
  "shrink-0 whitespace-nowrap text-xs font-semibold tracking-wider text-slate-300 transition-colors hover:text-amber-300";

export function SiteHeader() {
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-6">
          <Logo />

          {!loading && !user && (
            <div className="flex shrink-0 items-center gap-2 border-r border-white/10 pr-3 sm:pr-4">
              <Link
                to="/auth"
                search={{ mode: "signin" }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold tracking-wide text-slate-200 transition-colors hover:border-violet-400/40 hover:bg-white/[0.08] hover:text-white"
                activeProps={{ className: "border-violet-400 text-white" }}
              >
                <LogIn className="size-3.5 text-violet-400" aria-hidden />
                <span>KULLANICI GİRİŞİ</span>
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-600/30 px-2.5 py-1 text-xs font-semibold tracking-wide text-violet-200 transition-colors hover:bg-violet-600 hover:text-white"
                activeProps={{ className: "bg-violet-600 text-white" }}
              >
                <UserPlus className="size-3.5 text-amber-300" aria-hidden />
                <span>ÜYE OL</span>
              </Link>
            </div>
          )}

          <nav
            className="flex min-w-0 items-center gap-4 overflow-x-auto [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden"
            aria-label="Ana menü"
          >
            <Link
              to="/search"
              search={{}}
              className={NAV_LINK_CLASS}
              activeProps={{ className: "text-violet-300" }}
            >
              DİZİLER
            </Link>
            <Link
              to="/lists"
              className={NAV_LINK_CLASS}
              activeProps={{ className: "text-violet-300" }}
            >
              LİSTELER
            </Link>
            <Link
              to="/feed"
              className={NAV_LINK_CLASS}
              activeProps={{ className: "text-violet-300" }}
            >
              SOSYAL AKIŞ
            </Link>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeSwitcher />
          <AccountControl />
        </div>
      </div>
    </header>
  );
}
