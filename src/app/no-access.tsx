import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, TextLink } from "@/components";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/providers/AuthProvider";
import { aliases, colors, space, type } from "@/theme/tokens";

const messages = {
  "no-membership": {
    heading: "No access",
    body: "This account doesn't have access to My Band App. Ask the admin to add you, or sign in with a different email.",
  },
  "no-profile": {
    heading: "Almost there",
    body: "You have access, but your profile hasn't been set up yet. Ask the admin to create it, then try again.",
  },
  error: {
    heading: "Something went wrong",
    body: "We couldn't check your access. Try again, and if it keeps happening, share the details below with the admin.",
  },
} as const;

export default function NoAccess() {
  const { access, accessError, refreshAccess } = useAuth();
  const message =
    messages[
      access === "no-membership" || access === "no-profile" ? access : "error"
    ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.heading}>{message.heading}</Text>
          <Text style={styles.body}>{message.body}</Text>
          {access === "error" && accessError ? (
            <Text selectable style={styles.detail}>
              {accessError}
            </Text>
          ) : null}
        </View>
        <View style={styles.actions}>
          <Button block onPress={refreshAccess}>
            Try again
          </Button>
          <TextLink onPress={() => supabase.auth.signOut()}>Sign out</TextLink>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ink },
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: space.space6,
    gap: space.space8,
  },
  header: { gap: space.space2 },
  heading: {
    fontSize: type.screenHeading.fontSize,
    lineHeight: type.screenHeading.lineHeight,
    fontWeight: type.screenHeading.fontWeight,
    color: aliases.heading,
  },
  body: {
    fontSize: type.body.fontSize,
    lineHeight: type.body.lineHeight,
    fontWeight: type.body.fontWeight,
    color: colors.mist,
  },
  detail: {
    fontSize: type.body.fontSize,
    lineHeight: type.body.lineHeight,
    color: colors.mist,
    opacity: 0.7,
  },
  actions: { gap: space.space4, alignItems: "center" },
});
