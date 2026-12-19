export type UserRole = 'CITIZEN' | 'MODERATOR' | 'OFFICIAL_PARTNER' | 'SUPER_ADMIN';

export type NoiseCategory =
  | 'MODIFIED_EXHAUST'
  | 'LOUDSPEAKER'
  | 'DJ_MUSIC'
  | 'CONSTRUCTION'
  | 'TRAFFIC'
  | 'INDUSTRIAL'
  | 'OTHER';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'ACKNOWLEDGED'
  | 'UNDER_REVIEW'
  | 'FORWARDED'
  | 'ACTION_REPORTED'
  | 'RESOLVED'
  | 'REOPENED';

export type AISourceClass =
  | 'TRAFFIC_NOISE'
  | 'VEHICLE_EXHAUST_LIKE'
  | 'AMPLIFIED_MUSIC'
  | 'CONSTRUCTION_NOISE'
  | 'HUMAN_ACTIVITY'
  | 'INDUSTRIAL_LIKE'
  | 'OTHER_UNCERTAIN';

export const CATEGORY_LABELS: Record<NoiseCategory, string> = {
  MODIFIED_EXHAUST: 'Modified Vehicle Exhaust',
  LOUDSPEAKER: 'Loudspeaker',
  DJ_MUSIC: 'DJ / Amplified Music',
  CONSTRUCTION: 'Construction',
  TRAFFIC: 'Traffic',
  INDUSTRIAL: 'Industrial Noise',
  OTHER: 'Other',
};

export const STATUS_LABELS: Record<ComplaintStatus, string> = {
  SUBMITTED: 'Submitted',
  ACKNOWLEDGED: 'Acknowledged',
  UNDER_REVIEW: 'Under Review',
  FORWARDED: 'Forwarded',
  ACTION_REPORTED: 'Action Reported',
  RESOLVED: 'Resolved',
  REOPENED: 'Reopened',
};

export const AI_CLASS_LABELS: Record<AISourceClass, string> = {
  TRAFFIC_NOISE: 'Traffic Noise',
  VEHICLE_EXHAUST_LIKE: 'Vehicle Exhaust-like',
  AMPLIFIED_MUSIC: 'Amplified Music',
  CONSTRUCTION_NOISE: 'Construction Noise',
  HUMAN_ACTIVITY: 'Human Activity',
  INDUSTRIAL_LIKE: 'Industrial-like',
  OTHER_UNCERTAIN: 'Other / Uncertain',
};

export interface UserSummary {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  city: string;
  is_active: boolean;
  created_at: string;
}

export interface NoiseMeasurement {
  id: string;
  user_id?: string | null;
  avg_db_a: number;
  peak_db_a: number;
  duration_seconds: number;
  calibration_offset: number;
  approx_latitude?: number | null;
  approx_longitude?: number | null;
  locality?: string | null;
  is_estimated: boolean;
  device_label?: string | null;
  measured_at: string;
}

export interface EvidenceItem {
  id: string;
  complaint_id: string;
  file_type: string;
  mime_type: string;
  file_size_bytes: number;
  original_filename: string;
  consent_raw_audio: boolean;
  retention_expires_at: string;
  signed_url?: string | null;
  created_at: string;
}

export interface StatusHistoryItem {
  id: string;
  previous_status?: ComplaintStatus | null;
  new_status: ComplaintStatus;
  note?: string | null;
  changed_by_role?: string | null;
  created_at: string;
}

export interface ComplaintItem {
  id: string;
  reference_id: string;
  category: NoiseCategory;
  title: string;
  description: string;
  status: ComplaintStatus;
  locality: string;
  city: string;
  ward?: string | null;
  approx_latitude: number;
  approx_longitude: number;
  estimated_db_a?: number | null;
  incident_time: string;
  cluster_id?: string | null;
  assigned_to_id?: string | null;
  assigned_to_name?: string | null;
  is_demo_data: boolean;
  created_at: string;
  updated_at: string;
  evidence?: EvidenceItem[];
  status_history?: StatusHistoryItem[];
}

export interface HotspotItem {
  id: string;
  cell_key: string;
  locality: string;
  city: string;
  center_lat: number;
  center_lng: number;
  report_count: number;
  avg_db_a?: number | null;
  dominant_category: NoiseCategory;
  intensity: number;
  is_recurring: boolean;
  last_reported_at: string;
}

export interface AIAnalysisResult {
  id: string;
  predicted_class: AISourceClass;
  confidence: number;
  is_uncertain: boolean;
  model_name: string;
  model_version: string;
  duration_seconds: number;
  sample_rate: number;
  rms_db_fs: number;
  peak_db_fs: number;
  spectral_centroid_hz: number;
  spectral_rolloff_hz: number;
  zero_crossing_rate: number;
  class_probabilities: Record<AISourceClass, number>;
  disclaimer: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  event_type: string;
  title: string;
  message: string;
  related_complaint_id?: string | null;
  is_read: boolean;
  created_at: string;
}
