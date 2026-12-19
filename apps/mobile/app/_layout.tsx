import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { THEME } from "../src/api";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: THEME.surface },
          headerTintColor: THEME.text,
          contentStyle: { backgroundColor: THEME.bg },
        }}
      >
        <Stack.Screen name="index" options={{ title: "SHORLESS" }} />
        <Stack.Screen name="onboarding" options={{ title: "Welcome" }} />
        <Stack.Screen name="monitor" options={{ title: "Noise Monitor" }} />
        <Stack.Screen name="report" options={{ title: "Report Disturbance" }} />
        <Stack.Screen name="complaints" options={{ title: "My Complaints" }} />
      </Stack>
    </>
  );
}
