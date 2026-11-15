import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, ErrorMessage, Icon, TextField, TextLink } from "@/components";
import { sendMagicLink } from "@/lib/auth";
import { isValidEmail } from "@/lib/validation";
import { useAuth } from "@/providers/AuthProvider";
import { aliases, colors, space, type } from "@/theme/tokens";

export default function SignIn() {
  const { linkError } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    setError("");
    if (!isValidEmail(email)) {
      setError("Enter a valid email address");
      return;
    }

    setLoading(true);
    const sendError = await sendMagicLink(email);
    setLoading(false);

    if (sendError) {
      setError(sendError);
      return;
    }
    setSent(true);
  }

  const shownError = error || linkError;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View>
            <View style={styles.top}>
              <Icon name="moon" size={64} strokeWidth={2.5} />
            </View>
            {sent ? (
              <View style={styles.header}>
                <Text style={styles.heading}>Check your email</Text>
                <Text style={styles.subtitle}>
                  We sent a sign-in link to {email.trim()}. Open it on this
                  device to continue.
                </Text>
              </View>
            ) : (
              <>
                <View style={styles.header}>
                  <Text style={styles.heading}>Welcome back</Text>
                  <Text style={styles.subtitle}>
                    Enter your email and we&apos;ll send you a sign-in link.
                  </Text>
                </View>
                <TextField
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              </>
            )}
            {shownError ? (
              <View style={styles.errorContainer}>
                <ErrorMessage message={shownError} />
              </View>
            ) : null}
          </View>
          <View style={styles.actions}>
            {sent ? (
              <TextLink onPress={() => setSent(false)}>
                Use a different email
              </TextLink>
            ) : (
              <Button onPress={handleSubmit} disabled={loading} block>
                Send sign-in link
              </Button>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ink },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: space.space6,
    paddingVertical: space.space6,
  },
  top: { marginBottom: space.space8 },
  header: { gap: space.space2, marginBottom: space.space8 },
  heading: {
    fontSize: type.screenHeading.fontSize,
    lineHeight: type.screenHeading.lineHeight,
    fontWeight: type.screenHeading.fontWeight,
    color: aliases.heading,
  },
  subtitle: {
    fontSize: type.body.fontSize,
    lineHeight: type.body.lineHeight,
    fontWeight: type.body.fontWeight,
    color: colors.mist,
  },
  errorContainer: { marginTop: space.space5 },
  actions: { gap: space.space4, marginTop: space.space8, alignItems: "center" },
});
