import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { checkUsernameTaken } from "@/lib/social.functions";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: "signin" | "signup" } => {
    const m = s["mode"];
    if (m === "signin" || m === "signup") return { mode: m };
    return {};
  },
  head: () => ({
    meta: [
      { title: "Giriş yap veya kayıt ol — Dizilog" },
      { name: "description", content: "Dizilog'a e-posta adresinle kayıt ol ya da giriş yap." },
      { property: "og:title", content: "Giriş yap veya kayıt ol — Dizilog" },
      {
        property: "og:description",
        content: "Dizilog'a e-posta adresinle kayıt ol ya da giriş yap.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";
const USERNAME_RE = /^[a-z0-9_]{3,18}$/;

function AuthPage() {
  const navigate = useNavigate();
  const { mode: searchMode } = Route.useSearch();
  const checkUsername = useServerFn(checkUsernameTaken);
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<Mode>(searchMode ?? "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<"confirm" | "reset" | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (searchMode) {
      setError(null);
      setSent(null);
      setMode(searchMode);
    }
  }, [searchMode]);

  useEffect(() => {
    if (!loading && user) void navigate({ to: "/", replace: true });
  }, [loading, user, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (err) return setError("Bağlantı gönderilemedi. Lütfen tekrar dene.");
        return setSent("reset");
      }

      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) {
          return setError(
            err.code === "email_not_confirmed"
              ? "Önce e-postana gelen onay bağlantısına tıklamalısın."
              : err.code === "mock_disabled" || err.message === "Supabase not configured"
                ? "Supabase URL veya anahtarı tanımlanmadığı için oturum açılamıyor."
                : err.message || "E-posta ya da şifre hatalı.",
          );
        }
        return void navigate({ to: "/", replace: true });
      }

      const name = username.trim().toLowerCase();
      if (!USERNAME_RE.test(name)) {
        return setError(
          "Kullanıcı adı 3-18 karakter olmalı; küçük harf, rakam ve alt çizgi içerebilir.",
        );
      }
      if (password.length < 8) return setError("Şifre en az 8 karakter olmalı.");
      const { taken } = await checkUsername({ data: { username: name } });
      if (taken) return setError("Bu kullanıcı adı alınmış.");

      const { data, error: err } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin, data: { username: name } },
      });
      if (err) {
        return setError(
          err.code === "weak_password"
            ? "Bu şifre çok zayıf ya da bilinen bir şifre. Başka bir şifre dene."
            : err.code === "user_already_exists"
              ? "Bu e-posta ile zaten bir hesap var."
              : err.code === "mock_disabled" || err.message === "Supabase not configured"
                ? "Supabase URL veya anahtarı tanımlanmadığı için kayıt yapılamıyor."
                : err.message || "Kayıt tamamlanamadı. Lütfen tekrar dene.",
        );
      }
      if (data.session) return void navigate({ to: "/", replace: true });
      setSent("confirm");
    } catch {
      setError("Bir sorun oluştu. Lütfen tekrar dene.");
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="mx-auto max-w-sm px-4 py-20 text-center">
        <MailCheck className="mx-auto size-10 text-primary" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold">E-postanı kontrol et</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {sent === "confirm"
            ? `${email} adresine bir onay bağlantısı gönderdik. Bağlantıya tıkladıktan sonra giriş yapabilirsin.`
            : `${email} adresine şifre yenileme bağlantısı gönderdik.`}
        </p>
        <Button
          variant="secondary"
          className="mt-6"
          onClick={() => {
            setSent(null);
            setMode("signin");
          }}
        >
          Girişe dön
        </Button>
      </div>
    );
  }

  const title =
    mode === "signin"
      ? "Tekrar hoş geldin"
      : mode === "signup"
        ? "Dizilog'a katıl"
        : "Şifreni yenile";

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {mode === "forgot"
          ? "E-posta adresini yaz, sana bir yenileme bağlantısı gönderelim."
          : "Dizilerini puanlamak ve listeni tutmak için hesabına gir."}
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        {mode === "signup" && (
          <div className="space-y-1.5">
            <Label htmlFor="username">Kullanıcı adı</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              placeholder="ornek_izleyici"
              required
            />
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="email">E-posta</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>
        {mode !== "forgot" && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Şifre</Label>
              {mode === "signin" && (
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:text-primary"
                  onClick={() => {
                    setError(null);
                    setMode("forgot");
                  }}
                >
                  Şifremi unuttum
                </button>
              )}
            </div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required
            />
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={busy}>
          {busy
            ? "Lütfen bekle…"
            : mode === "signin"
              ? "Giriş yap"
              : mode === "signup"
                ? "Kayıt ol"
                : "Bağlantı gönder"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {mode === "signin" ? "Hesabın yok mu? " : "Zaten hesabın var mı? "}
        <button
          type="button"
          className="font-medium text-primary hover:underline"
          onClick={() => {
            setError(null);
            setMode(mode === "signin" ? "signup" : "signin");
          }}
        >
          {mode === "signin" ? "Kayıt ol" : "Giriş yap"}
        </button>
      </p>
      <p className="mt-2 text-center text-sm">
        <Link to="/" className="text-muted-foreground hover:text-foreground">
          Akışa dön
        </Link>
      </p>
    </div>
  );
}
