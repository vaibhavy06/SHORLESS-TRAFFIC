import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Audio } from "expo-av";
import { THEME } from "../src/api";

export default function MonitorScreen() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [status, setStatus] = useState("Inactive — press Start to request microphone permission.");
  const [dbEstimate, setDbEstimate] = useState<number | null>(null);

  const toggle = async () => {
    if (recording) {
      await recording.stopAndUnloadAsync();
      setRecording(null);
      setStatus("Measurement stopped. No audio was uploaded.");
      return;
    }
    const perm = await Audio.requestPermissionsAsync();
    if (!perm.granted) {
      setStatus("Microphone permission denied.");
      return;
    }
    await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
    const rec = new Audio.Recording();
    await rec.prepareToRecordAsync({
      ...Audio.RecordingOptionsPresets.LOW_QUALITY,
      isMeteringEnabled: true,
    });
    rec.setOnRecordingStatusUpdate((st) => {
      if (typeof st.metering === "number") {
        // Rough conversion from dBFS metering to ambient estimate
        const est = Math.max(25, Math.min(120, Math.round((95 + st.metering) * 10) / 10));
        setDbEstimate(est);
      }
    });
    await rec.startAsync();
    setRecording(rec);
    setStatus("Monitoring active (local estimate only).");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.value}>{dbEstimate !== null ? `${dbEstimate.toFixed(1)} dB` : "--"}</Text>
      <Text style={styles.status}>{status}</Text>
      <Pressable style={[styles.btn, recording && styles.stopBtn]} onPress={toggle}>
        <Text style={styles.btnText}>{recording ? "Stop Measurement" : "Start Measurement"}</Text>
      </Pressable>
      <Text style={styles.disclaimer}>
        Estimates only unless validated against a calibrated sound-level meter.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg, justifyContent: "center", alignItems: "center", padding: 24, gap: 16 },
  value: { color: THEME.lime, fontSize: 56, fontWeight: "800" },
  status: { color: THEME.muted, fontSize: 14, textAlign: "center" },
  btn: { backgroundColor: THEME.lime, borderRadius: 999, paddingHorizontal: 28, paddingVertical: 14 },
  stopBtn: { backgroundColor: "#F43F5E" },
  btnText: { color: THEME.bg, fontWeight: "700", fontSize: 15 },
  disclaimer: { color: THEME.muted, fontSize: 11, textAlign: "center", marginTop: 8 },
});
