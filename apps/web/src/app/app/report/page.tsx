"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, Upload, Mic, Save, RotateCcw } from "lucide-react";
import { apiFetch, CATEGORY_LABELS, KANPUR_LOCALITIES } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { NoiseMap } from "@/components/NoiseMap";
import { AudioRecorder } from "@/components/AudioRecorder";
import { LoadingState } from "@/components/LoadingState";
import { VehicleImage } from "@/components/ImageSwitcher";

const CATEGORIES = Object.entries(CATEGORY_LABELS);
const DRAFT_KEY = "shorless_report_draft";

interface DraftData {
  category: string;
  locality: string;
  lat: number;
  lng: number;
  title: string;
  description: string;
  estimatedDb: string;
  consentLoc: boolean;
  step: number;
}

export default function ReportWizardPage() {
  const { user, loading } = useAuth();
  const [step, setStep] = useState(1);
  const [hasDraft, setHasDraft] = useState(false);

  const [category, setCategory] = useState("DJ_MUSIC");
  const [locality, setLocality] = useState(KANPUR_LOCALITIES[0].name);
  const [lat, setLat] = useState(KANPUR_LOCALITIES[0].lat);
  const [lng, setLng] = useState(KANPUR_LOCALITIES[0].lng);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedDb, setEstimatedDb] = useState<string>("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [consentLoc, setConsentLoc] = useState(true);
  const [consentAudio, setConsentAudio] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [savingDraft, setSavingDraft] = useState(false);

  // Load draft on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const draftStr = localStorage.getItem(DRAFT_KEY);
      if (draftStr) {
        try {
          const draft = JSON.parse(draftStr) as DraftData;
          setHasDraft(true);
        } catch {
          localStorage.removeItem(DRAFT_KEY);
        }
      }
    }
  }, []);

  // Auto-save draft on changes
  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      if (typeof window !== "undefined") {
        const draft: DraftData = {
          category,
          locality,
          lat,
          lng,
          title,
          description,
          estimatedDb,
          consentLoc,
          step,
        };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        setHasDraft(true);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [category, locality, lat, lng, title, description, estimatedDb, consentLoc, step, user]);

  const restoreDraft = () => {
    if (typeof window !== "undefined") {
      const draftStr = localStorage.getItem(DRAFT_KEY);
      if (draftStr) {
        try {
          const draft = JSON.parse(draftStr) as DraftData;
          setCategory(draft.category);
          setLocality(draft.locality);
          setLat(draft.lat);
          setLng(draft.lng);
          setTitle(draft.title);
          setDescription(draft.description);
          setEstimatedDb(draft.estimatedDb);
          setConsentLoc(draft.consentLoc);
          setStep(draft.step);
        } catch {
          localStorage.removeItem(DRAFT_KEY);
        }
      }
    }
  };

  const clearDraft = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(DRAFT_KEY);
      setHasDraft(false);
    }
  };

  const saveDraftManually = () => {
    setSavingDraft(true);
    setTimeout(() => {
      setSavingDraft(false);
    }, 500);
  };

  if (loading) return <LoadingState message="Loading report form..." />;
  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Sign in to report a disturbance</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Reports are linked to your account so you receive real status updates and maintain a verifiable timeline.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login" className="btn-primary">Sign in</Link>
          <Link href="/register" className="btn-secondary">Register</Link>
        </div>
      </div>
    );
  }

  if (submittedRef) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <CheckCircle2 className="mx-auto h-12 w-12 text-lime-electric" />
          <h1 className="mt-4 font-display text-2xl font-bold text-ink">Report Saved in SHORLESS</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Your unique complaint reference ID is:
          </p>
          <div className="mt-4 inline-block rounded-xl border border-lime-electric/40 bg-lime-electric/10 px-5 py-2 font-mono text-lg font-bold text-lime-electric">
            {submittedRef}
          </div>
          <p className="mt-4 text-xs text-amber-200/85">
            Note: This report has been stored in SHORLESS for community evidence and triage. It has NOT been automatically submitted to the government.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/app/complaints" className="btn-primary">Track complaint</Link>
            <Link href="/explore" className="btn-secondary">View noise map</Link>
          </div>
        </div>
      </div>
    );
  }

  const handleUseGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(5)));
        setLng(Number(pos.coords.longitude.toFixed(5)));
      },
      () => setError("Unable to fetch GPS location. Select a locality or click the map.")
    );
  };

  const handleSubmit = async () => {
    setError(null);
    if (!consentLoc) {
      setError("Location consent is required to geotag the disturbance.");
      return;
    }
    if ((evidenceFile || recordedAudioBlob) && !consentAudio) {
      setError("Explicit consent is required to upload raw audio evidence.");
      return;
    }
    setSubmitting(true);
    try {
      const locMeta = KANPUR_LOCALITIES.find((l) => l.name === locality);
      const created = await apiFetch<{ id: string; reference_id: string }>("/complaints", {
        method: "POST",
        body: JSON.stringify({
          category,
          title: title.trim() || `${CATEGORY_LABELS[category]} near ${locality}`,
          description: description.trim(),
          locality,
          city: "Kanpur",
          ward: locMeta?.ward,
          latitude: lat,
          longitude: lng,
          estimated_db_a: estimatedDb ? parseFloat(estimatedDb) : null,
          consent_location: consentLoc,
        }),
      });

      if (evidenceFile) {
        const fd = new FormData();
        fd.append("file", evidenceFile);
        fd.append("consent_raw_audio", consentAudio ? "true" : "false");
        await apiFetch(`/complaints/${created.id}/evidence`, {
          method: "POST",
          body: fd,
        });
      }

      if (recordedAudioBlob) {
        const fd = new FormData();
        fd.append("file", new File([recordedAudioBlob], "recording.webm", { type: "audio/webm" }));
        fd.append("consent_raw_audio", consentAudio ? "true" : "false");
        await apiFetch(`/complaints/${created.id}/evidence`, {
          method: "POST",
          body: fd,
        });
      }
      clearDraft();
      setSubmittedRef(created.reference_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <span className="badge border-lime-electric/30 bg-lime-electric/10 text-lime-electric">
            Step {step} of 5
          </span>
          {hasDraft && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={restoreDraft}
                className="flex items-center gap-1.5 rounded-full border border-cyan-soft/30 bg-cyan-soft/10 px-3 py-1 text-xs text-cyan-soft hover:bg-cyan-soft/20 transition"
              >
                <RotateCcw className="h-3 w-3" /> Restore draft
              </button>
              <button
                type="button"
                onClick={clearDraft}
                className="flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-400/10 px-3 py-1 text-xs text-rose-400 hover:bg-rose-400/20 transition"
              >
                Clear draft
              </button>
            </div>
          )}
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink">Report a Noise Disturbance</h1>
        <div className="mt-4 flex gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className={`h-1.5 flex-1 rounded-full transition ${
                n <= step ? "bg-lime-electric" : "bg-white/10"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        {step === 1 && (
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">1. Select category</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {CATEGORIES.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={`rounded-2xl border p-4 text-left text-sm transition ${
                    category === key
                      ? "border-lime-electric bg-lime-electric/10 text-ink font-semibold"
                      : "border-white/10 bg-navy/50 text-ink-muted hover:border-white/25"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass-panel rounded-2xl p-3">
                <VehicleImage type="motorcycle" />
                <p className="mt-2 text-center text-xs text-ink-dim">
                  Motorcycles
                </p>
              </div>
              <div className="glass-panel rounded-2xl p-3">
                <VehicleImage type="car" />
                <p className="mt-2 text-center text-xs text-ink-dim">
                  Cars
                </p>
              </div>
              <div className="glass-panel rounded-2xl p-3">
                <VehicleImage type="truck" />
                <p className="mt-2 text-center text-xs text-ink-dim">
                  Trucks
                </p>
              </div>
              <div className="glass-panel rounded-2xl p-3">
                <VehicleImage type="scooter" />
                <p className="mt-2 text-center text-xs text-ink-dim">
                  Scooters
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-ink">2. Approximate location</h2>
            <div className="flex flex-wrap gap-3">
              <select
                value={locality}
                onChange={(e) => {
                  const found = KANPUR_LOCALITIES.find((l) => l.name === e.target.value);
                  setLocality(e.target.value);
                  if (found) {
                    setLat(found.lat);
                    setLng(found.lng);
                  }
                }}
                className="input-field flex-1"
              >
                {KANPUR_LOCALITIES.map((l) => (
                  <option key={l.name} value={l.name} className="bg-navy">
                    {l.name} ({l.ward})
                  </option>
                ))}
              </select>
              <button type="button" onClick={handleUseGps} className="btn-secondary">
                <MapPin className="h-4 w-4 text-lime-electric" /> Use GPS
              </button>
            </div>
            <NoiseMap
              heightClass="h-[260px]"
              selectedCenter={[lat, lng]}
              onSelectPoint={(newLat, newLng) => {
                setLat(Number(newLat.toFixed(5)));
                setLng(Number(newLng.toFixed(5)));
              }}
            />
            <label className="flex items-start gap-2 text-xs text-ink-muted cursor-pointer">
              <input type="checkbox" checked={consentLoc} onChange={(e) => setConsentLoc(e.target.checked)} className="mt-0.5 accent-lime-electric" />
              <span>
                I consent to storing this location for triage. Public maps only show an approximate ~300m blurred cell.
              </span>
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-ink">3. Describe the disturbance</h2>
            <div>
              <label className="mb-1.5 block text-xs text-ink-muted">Short summary title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field"
                placeholder="e.g., Late-night loudspeaker near residential lane"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-ink-muted">Details (min 10 chars)</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field"
                placeholder="Time pattern, approximate duration, how it affects residents or students..."
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-ink-muted">Optional estimated sound level dB(A)</label>
              <input
                type="number"
                min={20}
                max={140}
                step={0.1}
                value={estimatedDb}
                onChange={(e) => setEstimatedDb(e.target.value)}
                className="input-field"
                placeholder="e.g., 84.5"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="font-display text-xl font-semibold text-ink">4. Supporting evidence (optional)</h2>

            {/* Audio Recording */}
            <div>
              <label className="mb-2 block text-xs text-ink-muted">Record audio directly</label>
              <AudioRecorder
                onRecordingComplete={(blob) => setRecordedAudioBlob(blob)}
                maxDuration={30}
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="mb-2 block text-xs text-ink-muted">Or upload a file</label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-navy/50 p-8 text-center hover:border-lime-electric/40 transition">
                <Upload className="h-6 w-6 text-lime-electric" />
                <span className="mt-2 text-sm text-ink">
                  {evidenceFile ? evidenceFile.name : "Attach audio (.wav/.mp3/.m4a), image, or video"}
                </span>
                <span className="mt-1 text-xs text-ink-dim">Stored securely via UUID keys & HMAC-signed URLs (max 15 MB)</span>
                <input
                  type="file"
                  accept=".wav,.mp3,.m4a,.ogg,.jpg,.jpeg,.png,.webp,.mp4,.mov"
                  className="hidden"
                  onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {(evidenceFile || recordedAudioBlob) && (
              <label className="flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/5 p-3 text-xs text-amber-100 cursor-pointer">
                <input type="checkbox" checked={consentAudio} onChange={(e) => setConsentAudio(e.target.checked)} className="mt-0.5 accent-lime-electric" />
                <span>
                  I explicitly consent to uploading this raw audio clip (auto-expires after 30 days by default).
                </span>
              </label>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-ink">5. Review & submit</h2>
            <div className="rounded-2xl border border-white/[0.08] bg-navy/60 p-4 text-sm space-y-2">
              <div><span className="text-ink-dim">Category:</span> <span className="text-ink font-medium">{CATEGORY_LABELS[category]}</span></div>
              <div><span className="text-ink-dim">Locality:</span> <span className="text-ink font-medium">{locality}, Kanpur</span></div>
              <div><span className="text-ink-dim">Title:</span> <span className="text-ink">{title || `${CATEGORY_LABELS[category]} near ${locality}`}</span></div>
              <div><span className="text-ink-dim">Description:</span> <span className="text-ink-muted">{description}</span></div>
              {estimatedDb && <div><span className="text-ink-dim">Est. level:</span> <span className="text-lime-electric">{estimatedDb} dB(A)</span></div>}
              <div><span className="text-ink-dim">Evidence:</span> <span className="text-ink">
                {evidenceFile ? evidenceFile.name : recordedAudioBlob ? "Audio recording" : "None attached"}
              </span></div>
            </div>
            <p className="text-xs text-amber-200/85">
              Submitting saves your report inside SHORLESS with a unique reference ID. It does not automatically submit to police or government portals.
            </p>
          </div>
        )}

        {error && (
          <p className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
            {error}
          </p>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-white/[0.06] pt-5">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="btn-secondary !py-2 text-xs disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
            <button
              type="button"
              onClick={saveDraftManually}
              disabled={savingDraft}
              className="btn-secondary !py-2 text-xs disabled:opacity-40"
            >
              <Save className="h-3.5 w-3.5" /> {savingDraft ? "Saved" : "Save draft"}
            </button>
          </div>

          {step < 5 ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                if (step === 3 && description.trim().length < 10) {
                  setError("Please enter at least 10 characters describing the disturbance.");
                  return;
                }
                setStep((s) => s + 1);
              }}
              className="btn-primary !py-2 text-xs"
            >
              Continue <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="btn-primary !py-2 text-xs"
            >
              {submitting ? "Submitting..." : "Submit Report"}
              <CheckCircle2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
