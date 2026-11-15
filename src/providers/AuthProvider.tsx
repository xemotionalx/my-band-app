import type { Session } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";

import { handleAuthUrl } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

/**
 * What the signed-in user can do in this app:
 * - `no-membership`: no 'band' row in public.app_members
 * - `no-profile`: member, but no band.profiles row (profiles aren't auto-created)
 * - `profile-incomplete`: profile exists, username/display name not chosen yet
 * - `ready`: all good
 * - `error`: couldn't check (e.g. offline)
 */
export type AccessState =
  "no-membership" | "no-profile" | "profile-incomplete" | "ready" | "error";

type AuthContextValue = {
  session: Session | null;
  isLoading: boolean;
  /** null while loading, or when signed out. */
  access: AccessState | null;
  /** Set when an emailed link couldn't be used; shown on the sign-in screen. */
  linkError: string;
  refreshAccess: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  session: null,
  isLoading: true,
  access: null,
  linkError: "",
  refreshAccess: async () => {},
});

async function fetchAccess(userId: string): Promise<AccessState> {
  const { data: membership, error: membershipError } = await supabase
    .schema("public")
    .from("app_members")
    .select("app")
    .eq("user_id", userId)
    .eq("app", "band")
    .maybeSingle();
  if (membershipError) return "error";
  if (!membership) return "no-membership";

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("profile_completed")
    .eq("id", userId)
    .maybeSingle();
  if (profileError) return "error";
  if (!profile) return "no-profile";
  return profile.profile_completed ? "ready" : "profile-incomplete";
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [access, setAccess] = useState<AccessState | null>(null);
  const [linkError, setLinkError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Complete magic-link sign-ins when the emailed link opens the app.
  useEffect(() => {
    const open = (url: string | null) =>
      handleAuthUrl(url).then((error) => {
        if (error) setLinkError(error);
      });

    const subscription = Linking.addEventListener("url", ({ url }) => {
      open(url);
    });
    Linking.getInitialURL().then(open);

    return () => subscription.remove();
  }, []);

  const userId = session?.user.id;

  useEffect(() => {
    let isMounted = true;

    if (!userId) {
      Promise.resolve().then(() => {
        if (isMounted) setAccess(null);
      });
    } else {
      fetchAccess(userId).then((next) => {
        if (isMounted) setAccess(next);
      });
    }

    return () => {
      isMounted = false;
    };
  }, [userId]);

  const refreshAccess = useCallback(async () => {
    if (!userId) return;
    setAccess(await fetchAccess(userId));
  }, [userId]);

  return (
    <AuthContext.Provider
      value={{ session, isLoading, access, linkError, refreshAccess }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
