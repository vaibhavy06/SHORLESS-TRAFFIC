export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const CATEGORY_LABELS: Record<string, string> = {
  MODIFIED_EXHAUST: "Modified Vehicle Exhaust",
  LOUDSPEAKER: "Loudspeaker",
  DJ_MUSIC: "DJ / Amplified Music",
  CONSTRUCTION: "Construction",
  TRAFFIC: "Traffic",
  INDUSTRIAL: "Industrial Noise",
  OTHER: "Other",
};

export const CATEGORY_COLORS: Record<string, string> = {
  MODIFIED_EXHAUST: "#F97316",
  LOUDSPEAKER: "#FACC15",
  DJ_MUSIC: "#C6F36B",
  CONSTRUCTION: "#75D7E8",
  TRAFFIC: "#60A5FA",
  INDUSTRIAL: "#C084FC",
  OTHER: "#94A3B8",
};

export const STATUS_LABELS: Record<string, string> = {
  SUBMITTED: "Submitted",
  ACKNOWLEDGED: "Acknowledged",
  UNDER_REVIEW: "Under Review",
  FORWARDED: "Forwarded",
  ACTION_REPORTED: "Action Reported",
  RESOLVED: "Resolved",
  REOPENED: "Reopened",
};

export const STATUS_BADGE_CLASSES: Record<string, string> = {
  SUBMITTED: "border-slate-500/40 bg-slate-500/15 text-slate-200",
  ACKNOWLEDGED: "border-sky-400/40 bg-sky-400/15 text-sky-200",
  UNDER_REVIEW: "border-amber-400/40 bg-amber-400/15 text-amber-200",
  FORWARDED: "border-purple-400/40 bg-purple-400/15 text-purple-200",
  ACTION_REPORTED: "border-cyan-soft/40 bg-cyan-soft/15 text-cyan-soft",
  RESOLVED: "border-lime-electric/40 bg-lime-electric/15 text-lime-electric",
  REOPENED: "border-rose-400/40 bg-rose-400/15 text-rose-200",
};

export const AI_CLASS_LABELS: Record<string, string> = {
  TRAFFIC_NOISE: "Traffic Noise",
  VEHICLE_EXHAUST_LIKE: "Vehicle Exhaust-like",
  AMPLIFIED_MUSIC: "Amplified Music",
  CONSTRUCTION_NOISE: "Construction Noise",
  HUMAN_ACTIVITY: "Human Activity",
  INDUSTRIAL_LIKE: "Industrial-like",
  OTHER_UNCERTAIN: "Other / Uncertain",
};

export const KANPUR_LOCALITIES: { name: string; lat: number; lng: number; ward: string }[] = [
  { name: "Swaroop Nagar", lat: 26.4862, lng: 80.3125, ward: "Ward 48" },
  { name: "Kakadeo", lat: 26.4795, lng: 80.2962, ward: "Ward 62" },
  { name: "Civil Lines", lat: 26.4765, lng: 80.351, ward: "Ward 15" },
  { name: "Kidwai Nagar", lat: 26.4305, lng: 80.3238, ward: "Ward 31" },
  { name: "Naveen Market", lat: 26.473, lng: 80.334, ward: "Ward 18" },
  { name: "Panki", lat: 26.4535, lng: 80.2512, ward: "Ward 54" },
  { name: "Tilak Nagar", lat: 26.4888, lng: 80.321, ward: "Ward 45" },
  { name: "Gumti No. 5", lat: 26.4622, lng: 80.3088, ward: "Ward 39" },
  { name: "Govind Nagar", lat: 26.445, lng: 80.3102, ward: "Ward 41" },
  { name: "Kalyanpur", lat: 26.4982, lng: 80.264, ward: "Ward 66" },
  { name: "Arya Nagar", lat: 26.4824, lng: 80.3157, ward: "Ward 47" },
  { name: "Kanpur Central", lat: 26.4549, lng: 80.3512, ward: "Ward 22" },
];

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("shorless_token");
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem("shorless_token", token);
  } else {
    window.localStorage.removeItem("shorless_token");
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) {
        message = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail);
      }
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}
