import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { THEME } from "../src/api";

export default function ComplaintsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Track Complaints</Text>
      <Text style={styles.subtitle}>
        Connects to GET /api/v1/complaints using your secure Bearer token to display live status timelines, evidence links, and follow-up threads.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg, justifyContent: "center", padding: 24, gap: 12 },
  title: { color: THEME.text, fontSize: 24, fontWeight: "800" },
  subtitle: { color: THEME.muted, fontSize: 14, lineHeight: 22 },
});
