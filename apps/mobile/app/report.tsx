import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { THEME } from "../src/api";

const CATEGORIES = ["DJ_MUSIC", "LOUDSPEAKER", "MODIFIED_EXHAUST", "CONSTRUCTION", "TRAFFIC", "INDUSTRIAL", "OTHER"];

export default function ReportScreen() {
  const [category, setCategory] = useState("DJ_MUSIC");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locality, setLocality] = useState("Swaroop Nagar");
  const [notice, setNotice] = useState<string | null>(null);

  const validate = () => {
    if (description.trim().length < 10) {
      setNotice("Please provide at least 10 characters describing the disturbance.");
      return;
    }
    setNotice(
      `Ready to submit "${title || category}" in ${locality} via POST /api/v1/complaints once authenticated.`
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Select Category</Text>
      {CATEGORIES.map((c) => (
        <Pressable
          key={c}
          onPress={() => setCategory(c)}
          style={[styles.chip, category === c && styles.chipActive]}
        >
          <Text style={[styles.chipText, category === c && styles.chipTextActive]}>
            {c.replace("_", " ")}
          </Text>
        </Pressable>
      ))}
      <TextInput placeholder="Short title" placeholderTextColor={THEME.muted} style={styles.input} value={title} onChangeText={setTitle} />
      <TextInput placeholder="Locality (e.g., Kakadeo)" placeholderTextColor={THEME.muted} style={styles.input} value={locality} onChangeText={setLocality} />
      <TextInput placeholder="Describe the disturbance..." placeholderTextColor={THEME.muted} style={[styles.input, { height: 96 }]} multiline value={description} onChangeText={setDescription} />
      <Pressable style={styles.btn} onPress={validate}>
        <Text style={styles.btnText}>Review Report</Text>
      </Pressable>
      {notice && <Text style={styles.notice}>{notice}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  content: { padding: 20, gap: 10 },
  heading: { color: THEME.text, fontSize: 18, fontWeight: "700", marginBottom: 4 },
  chip: { borderColor: THEME.border, borderWidth: 1, borderRadius: 12, padding: 12, backgroundColor: THEME.surface },
  chipActive: { borderColor: THEME.lime, backgroundColor: "rgba(198,243,107,0.12)" },
  chipText: { color: THEME.muted, fontSize: 13 },
  chipTextActive: { color: THEME.lime, fontWeight: "700" },
  input: { backgroundColor: THEME.surface, borderColor: THEME.border, borderWidth: 1, borderRadius: 12, padding: 12, color: THEME.text, marginTop: 4 },
  btn: { backgroundColor: THEME.lime, borderRadius: 999, paddingVertical: 14, alignItems: "center", marginTop: 8 },
  btnText: { color: THEME.bg, fontWeight: "700", fontSize: 15 },
  notice: { color: THEME.cyan, fontSize: 12, marginTop: 8 },
});
