import { Stack, type Href } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import {
  AuthProvider,
  useAuth,
  type AccessState,
} from "@/providers/AuthProvider";

/**
 * The one screen that is valid for the current auth state. Every guard below
 * redirects here when it fails, so a URL the user can't open (for example `/`
 * right after signing out) lands on a real screen instead of "Unmatched Route".
 */
function homeFor(hasSession: boolean, access: AccessState | null): Href {
  if (!hasSession) return "/sign-in";
  if (access === "ready") return "/";
  if (access === "profile-incomplete") return "/complete-profile";
  return "/no-access";
}

function RootNavigator() {
  const { session, isLoading, access } = useAuth();

  if (isLoading || (session && access === null)) {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
      </View>
    );
  }

  const home = homeFor(!!session, access);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!session} redirectTo={home}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected
        guard={
          !!session &&
          (access === "no-membership" ||
            access === "no-profile" ||
            access === "error")
        }
        redirectTo={home}
      >
        <Stack.Screen name="no-access" />
      </Stack.Protected>
      <Stack.Protected
        guard={!!session && access === "profile-incomplete"}
        redirectTo={home}
      >
        <Stack.Screen name="complete-profile" />
      </Stack.Protected>
      <Stack.Protected
        guard={!!session && access === "ready"}
        redirectTo={home}
      >
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
});
