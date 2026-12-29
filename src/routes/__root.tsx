import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { InstallHint } from "@/components/install-hint";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/hooks/use-auth";
import { THEME_STORAGE_KEY, ThemeProvider } from "@/hooks/use-theme";

function ErrorComponent(props: ErrorComponentProps) {
  const { error } = props;
  console.error(error);
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return <RouteError {...props} />;
}

function NotFoundComponent() {
  return <RouteNotFound />;
}

const DESCRIPTION =
  "Dizilog: izlediğin dizileri bölüm bölüm takip et, sezon finallerini puanla ve spoilersız tartış.";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Dizilog — Sosyal Dizi Günlüğü ve Keşif Platformu" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#0B0E14" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Dizilog" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black" },
      { property: "og:title", content: "Dizilog" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="pink"||t==="lavender"||t==="dark"){document.documentElement.dataset.theme=t;if(t==="dark"){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}else{document.documentElement.dataset.theme="dark";document.documentElement.classList.add("dark");}}catch(e){document.documentElement.dataset.theme="dark";}})();`;

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" data-theme="dark" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/30 selection:text-foreground">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <div className="flex min-h-screen flex-col bg-background text-foreground">
            <SiteHeader />
            <main className="flex-1">
              {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
              <Outlet />
            </main>
            <footer className="border-t border-border bg-background py-8 text-center text-xs text-muted-foreground">
              <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
                <span className="font-display font-semibold text-foreground/80">Dizilog</span>
                <span>
                  Dizi bilgileri ve afişler TMDB tarafından sağlanır. Bu ürün TMDB API&apos;sini
                  kullanır ancak TMDB tarafından onaylanmamıştır.
                </span>
              </div>
            </footer>
          </div>
          <Toaster />
          <InstallHint />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
