import * as Linking from "expo-linking";

import { supabase } from "@/lib/supabase";

/** Sends a sign-in link. Resolves with an error message, or null when the email went out. */
export async function sendMagicLink(email: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: {
      // Sign-ups are closed in the LIFE project; only existing users can sign in.
      shouldCreateUser: false,
      // Returns to the app's own scheme (`mybandapp://`), which must be in the redirect allow-list.
      emailRedirectTo: Linking.createURL("/"),
    },
  });
  return error ? error.message : null;
}

/**
 * Finishes a magic-link sign-in: the emailed link opens the app at
 * `mybandapp:///#access_token=...&refresh_token=...`. Resolves with an error
 * message, or null when the URL isn't an auth link or the session was set.
 */
export async function handleAuthUrl(
  url: string | null,
): Promise<string | null> {
  const fragment = url?.split("#")[1];
  if (!fragment) return null;

  const params = new URLSearchParams(fragment);
  const errorDescription = params.get("error_description");
  if (errorDescription) return errorDescription.replace(/\+/g, " ");

  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (!accessToken || !refreshToken) return null;

  const { error } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  return error ? "Couldn't sign you in with that link." : null;
}
