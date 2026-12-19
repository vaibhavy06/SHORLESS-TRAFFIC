export const THEME = {
  bg: "#0B1020",
  surface: "#111827",
  border: "#1F2A44",
  lime: "#C6F36B",
  cyan: "#75D7E8",
  text: "#F8FAFC",
  muted: "#94A3B8",
} as const;

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://10.0.2.2:8000/api/v1";

export async function mobileFetch<T>(
  path: string,
  token?: string | null,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}
