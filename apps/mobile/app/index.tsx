import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { THEME } from "../src/api";

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>KANPUR · CIVIC ACOUSTIC INTELLIGENCE</Text>
      <Text style={styles.title}>Because peace shouldn&apos;t be a luxury.</Text>
      <Text style={styles.subtitle}>
        Measure ambient noise, submit structured reports with consent, and track progress transparently.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>AMBIENT MONITOR</Text>
        <Text style={styles.cardBig}>Inactive</Text>
        <Text style={styles.cardNote}>
          Microphone stays off until you explicitly start a measurement.
        </Text>
      </View>

      <View style={styles.actions}>
        <Link href="/monitor" asChild>
          <Pressable style={styles.primaryBtn}>
            <Text style={styles.primaryText}>Start Noise Monitor</Text>
          </Pressable>
        </Link>
        <Link href="/report" asChild>
          <Pressable style={styles.secondaryBtn}>
            <Text style={styles.secondaryText}>Report a Disturbance</Text>
          </Pressable>
        </Link>
        <Link href="/complaints" asChild>
          <Pressable style={styles.secondaryBtn}>
            <Text style={styles.secondaryText}>Track Complaints</Text>
          </Pressable>
        </Link>
        <Link href="/onboarding" asChild>
          <Pressable style={styles.secondaryBtn}>
            <Text style={styles.secondaryText}>Privacy & Onboarding Guide</Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  content: { padding: 20, gap: 16 },
  kicker: { color: THEME.cyan, fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  title: { color: THEME.text, fontSize: 28, fontWeight: "800" },
  subtitle: { color: THEME.muted, fontSize: 15, lineHeight: 22 },
  card: {
    backgroundColor: THEME.surface,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    marginTop: 8,
  },
  cardLabel: { color: THEME.muted, fontSize: 11, fontWeight: "600" },
  cardBig: { color: THEME.lime, fontSize: 32, fontWeight: "800", marginTop: 6 },
  cardNote: { color: THEME.muted, fontSize: 12, marginTop: 6 },
  actions: { gap: 12, marginTop: 8 },
  primaryBtn: { backgroundColor: THEME.lime, borderRadius: 999, paddingVertical: 14, alignItems: "center" },
  primaryText: { color: THEME.bg, fontWeight: "700", fontSize: 15 },
  secondaryBtn: {
    backgroundColor: THEME.surface,
    borderColor: THEME.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
  },
  secondaryText: { color: THEME.text, fontWeight: "600", fontSize: 14 },
});
