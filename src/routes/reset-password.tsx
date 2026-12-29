import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Yeni şifre belirle — Dizilog" },
      { name: "description", content: "Dizilog hesabın için yeni bir şifre belirle." },
      { property: "og:title", content: "Yeni şifre belirle — Dizilog" },
      { property: "og:description", content: "Dizilog hesabın için yeni bir şifre belirle." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [isRecovery, setIsRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // The emailed link lands here with type=recovery in the URL hash.
  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setIsRecovery(true);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError("Şifre en az 8 karakter olmalı.");
    setError(null);
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      return setError(
        err.code === "weak_password"
          ? "Bu şifre çok zayıf ya da bilinen bir şifre. Başka bir şifre dene."
          : "Şifre güncellenemedi. Bağlantının süresi dolmuş olabilir.",
      );
    }
    toast.success("Şifren güncellendi");
    void navigate({ to: "/", replace: true });
  };

  if (!loading && !user && !isRecovery) {
    return (
      <div className="mx-auto max-w-sm px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Bağlantı geçersiz</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Bu şifre yenileme bağlantısı geçersiz ya da süresi dolmuş. Yeni bir bağlantı iste.
        </p>
        <Button asChild className="mt-6">
          <Link to="/auth">Girişe dön</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-3xl font-bold">Yeni şifre belirle</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="new-password">Yeni şifre</Label>
          <Input
            id="new-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={busy || !user}>
          {busy ? "Lütfen bekle…" : "Şifreyi kaydet"}
        </Button>
      </form>
    </div>
  );
}
