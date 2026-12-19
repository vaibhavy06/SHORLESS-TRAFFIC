import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { THEME } from "../src/api";

const STEPS = [
  {
    title: "Understand urban noise",
    body: "Recurring loudspeakers, modified exhausts, and late-night construction affect sleep, focus, and health across Kanpur.",
  },
  {
    title: "How monitoring works",
    body: "Use your phone microphone on demand to estimate ambient dB(A). All readings are labeled as estimates unless calibrated.",
  },
  {
    title: "Privacy & permissions",
    body: "SHORLESS never records continuously in the background and never exposes exact residential coordinates on public maps.",
  },
];

export default function OnboardingScreen() {
  const [idx, setIdx] = useState(0);
  const step = STEPS[idx];

  return (
    <View style={styles.container}>
      <Text style={styles.step}>STEP {idx + 1} OF {STEPS.length}</Text>
      <Text style={styles.title}>{step.title}</Text>
      <Text style={styles.body}>{step.body}</Text>
      <Pressable
        style={styles.btn}
        onPress={() => (idx < STEPS.length - 1 ? setIdx(idx + 1) : router.replace("/"))}
      >
        <Text style={styles.btnText}>{idx < STEPS.length - 1 ? "Next" : "Get Started"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg, justifyContent: "center", padding: 24, gap: 16 },
  step: { color: THEME.lime, fontSize: 12, fontWeight: "700", letterSpacing: 1 },
  title: { color: THEME.text, fontSize: 28, fontWeight: "800" },
  body: { color: THEME.muted, fontSize: 16, lineHeight: 24 },
  btn: { backgroundColor: THEME.lime, borderRadius: 999, paddingVertical: 14, alignItems: "center", marginTop: 12 },
  btnText: { color: THEME.bg, fontWeight: "700", fontSize: 15 },
});
