import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";

type AuthUser = { id: string; email: string | null };
type AuthState = {
  user: AuthUser | null;
  username: string | null;
  avatarUrl: string | null;
  loading: boolean;
};

const AuthContext = createContext<AuthState>({
  user: null,
  username: null,
  avatarUrl: null,
  loading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // The app's single auth subscriber.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const next = session?.user
        ? { id: session.user.id, email: session.user.email ?? null }
        : null;
      setUser((prev) => (prev?.id === next?.id && prev?.email === next?.email ? prev : next));
      setLoading(false);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  const userId = user?.id;
  const profile = useQuery({
    queryKey: ["my-profile", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("username, avatar_path")
        .eq("id", userId ?? "")
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      let avatarUrl: string | null = null;
      if (data.avatar_path) {
        const signed = await supabase.storage
          .from("avatars")
          .createSignedUrl(data.avatar_path, 60 * 60 * 24);
        avatarUrl = signed.data?.signedUrl ?? null;
      }
      return { username: data.username, avatarPath: data.avatar_path, avatarUrl };
    },
  });

  const fallbackUsername = user?.email
    ? user.email
        .split("@")[0]
        ?.toLowerCase()
        .replace(/[^a-z0-9_]/g, "")
        .slice(0, 18) || "user"
    : null;
  const value = useMemo(
    () => ({
      user,
      username: user ? (profile.data?.username ?? fallbackUsername) : null,
      avatarUrl: user ? (profile.data?.avatarUrl ?? null) : null,
      loading,
    }),
    [user, profile.data, fallbackUsername, loading],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
