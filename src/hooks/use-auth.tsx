import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";

type AuthUser = {
  id: string;
  email: string | null;
  userMetadataUsername?: string | null;
};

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

  // Initial session check + single auth subscriber.
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const meta = session.user.user_metadata as Record<string, unknown> | undefined;
        const metaUsername =
          (meta?.["username"] as string | undefined) ||
          (meta?.["user_name"] as string | undefined) ||
          null;
        setUser({
          id: session.user.id,
          email: session.user.email ?? null,
          userMetadataUsername: metaUsername,
        });
      }
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const meta = session?.user?.user_metadata as Record<string, unknown> | undefined;
      const metaUsername =
        (meta?.["username"] as string | undefined) ||
        (meta?.["user_name"] as string | undefined) ||
        null;
      const next = session?.user
        ? {
            id: session.user.id,
            email: session.user.email ?? null,
            userMetadataUsername: metaUsername,
          }
        : null;
      setUser((prev) =>
        prev?.id === next?.id &&
        prev?.email === next?.email &&
        prev?.userMetadataUsername === next?.userMetadataUsername
          ? prev
          : next,
      );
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
      if (!userId) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, avatar_path")
        .eq("id", userId)
        .maybeSingle();
      if (error) {
        console.warn("[my-profile] error loading profile:", error.message);
        return null;
      }
      if (!data) return null;
      let avatarUrl: string | null = null;
      if (data.avatar_path) {
        try {
          const signed = await supabase.storage
            .from("avatars")
            .createSignedUrl(data.avatar_path, 60 * 60 * 24);
          avatarUrl = signed.data?.signedUrl ?? null;
        } catch {
          // ignore storage signing error
        }
      }
      return { id: data.id, username: data.username, avatarPath: data.avatar_path, avatarUrl };
    },
    staleTime: 5 * 60 * 1000,
  });

  const resolvedUsername = profile.data?.username || user?.userMetadataUsername || null;

  const value = useMemo(
    () => ({
      user,
      username: user ? resolvedUsername : null,
      avatarUrl: user ? (profile.data?.avatarUrl ?? null) : null,
      loading: loading || (Boolean(user) && profile.isLoading && !resolvedUsername),
    }),
    [user, profile.data, resolvedUsername, loading, profile.isLoading],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
