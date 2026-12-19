"use client";

import React, { useEffect, useState } from "react";
import { Cpu, History, Upload } from "lucide-react";
import { LiveNoiseMeter } from "@/components/LiveNoiseMeter";
import { AI_CLASS_LABELS, apiFetch, KANPUR_LOCALITIES } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface MeasurementItem {
  id: string;
  avg_db_a: number;
  peak_db_a: number;
  duration_seconds: number;
  calibration_offset: number;
  locality?: string | null;
  measured_at: string;
}

interface AIResult {
  id: string;
  predicted_class: string;
  confidence: number;
  is_uncertain: boolean;
  model_name: string;
  model_version: string;
  duration_seconds: number;
  sample_rate: number;
  rms_db_fs: number;
  spectral_centroid_hz: number;
  class_probabilities: Record<string, number>;
  disclaimer: string;
}

export default function MonitorPage() {
  const { user } = useAuth();
  const [locality, setLocality] = useState(KANPUR_LOCALITIES[0].name);
  const [history, setHistory] = useState<MeasurementItem[]>([]);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  // AI Audio Analyzer state
  const [file, setFile] = useState<File | null>(null);
  const [aiConsent, setAiConsent] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const loadHistory = () => {
    if (!user) return;
    apiFetch<MeasurementItem[]>("/noise/measurements")
      .then(setHistory)
      .catch(() => {});
  };

  useEffect(() => {
    loadHistory();
  }, [user]);

  const handleSave = async (stats: {
    avgDb: number;
    peakDb: number;
    durationSec: number;
    calibrationOffset: number;
  }) => {
    setSaveMsg(null);
    if (!user) {
      setSaveMsg("Sign in to persist measurement logs to your history.");
      return;
    }
    const loc = KANPUR_LOCALITIES.find((l) => l.name === locality);
    await apiFetch("/noise/measurements", {
      method: "POST",
      body: JSON.stringify({
        avg_db_a: stats.avgDb,
        peak_db_a: stats.peakDb,
        duration_seconds: stats.durationSec,
        calibration_offset: stats.calibrationOffset,
        latitude: loc?.lat,
        longitude: loc?.lng,
        locality,
        consent_microphone: true,
      }),
    });
    setSaveMsg("Measurement estimate saved to your history.");
    loadHistory();
  };

  const handleClassify = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiError(null);
    setAiResult(null);
    if (!file) {
      setAiError("Select a PCM WAV audio file first.");
      return;
    }
    if (!aiConsent) {
      setAiError("Please confirm consent before running acoustic classification.");
      return;
    }
    setAiLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("consent_audio_analysis", "true");
      const res = await apiFetch<AIResult>("/ai/classify", {
        method: "POST",
        body: fd,
      });
      setAiResult(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Classification failed.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="badge border-lime-electric/30 bg-lime-electric/10 text-lime-electric">
            Noise Monitor & AI Lab
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink">
            Measure & Analyze Urban Sound
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-ink-muted">Locality:</label>
          <select
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className="input-field !w-auto !py-1.5 text-xs"
          >
            {KANPUR_LOCALITIES.map((l) => (
              <option key={l.name} value={l.name} className="bg-navy">
                {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-4">
          <LiveNoiseMeter onSave={handleSave} />
          {saveMsg && <p className="text-xs text-lime-electric px-2">{saveMsg}</p>}
        </div>

        <div className="space-y-6 lg:col-span-6">
          {/* AI Audio Analyzer */}
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-cyan-soft" />
              <h2 className="font-display text-lg font-semibold text-ink">
                AI Sound-Source Indication (WAV)
              </h2>
            </div>
            <p className="mt-1.5 text-xs text-ink-muted">
              Runs real spectral feature extraction and probabilistic classification via the SHORLESS AI engine.
            </p>

            <form onSubmit={handleClassify} className="mt-4 space-y-3">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-navy/50 p-5 text-center transition hover:border-cyan-soft/50">
                <Upload className="h-5 w-5 text-cyan-soft" />
                <span className="mt-2 text-xs text-ink">
                  {file ? file.name : "Choose a PCM WAV clip (0.25s – 120s)"}
                </span>
                <input
                  type="file"
                  accept=".wav,audio/wav"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>

              <label className="flex items-start gap-2 text-xs text-ink-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiConsent}
                  onChange={(e) => setAiConsent(e.target.checked)}
                  className="mt-0.5 accent-cyan-soft"
                />
                <span>I consent to sending this audio clip for automated sound-source analysis.</span>
              </label>

              {aiError && (
                <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
                  {aiError}
                </p>
              )}

              <button type="submit" disabled={aiLoading} className="btn-secondary w-full">
                {aiLoading ? "Analyzing acoustic features..." : "Analyze Audio Clip"}
              </button>
            </form>

            {aiResult && (
              <div className="mt-5 rounded-2xl border border-cyan-soft/25 bg-navy/70 p-4 text-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-ink-dim">Predicted indication</span>
                  <span className="font-semibold text-lime-electric">
                    {AI_CLASS_LABELS[aiResult.predicted_class] || aiResult.predicted_class}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-dim">Confidence</span>
                  <span className="font-mono text-ink">{(aiResult.confidence * 100).toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-dim">Spectral Centroid / RMS</span>
                  <span className="font-mono text-cyan-soft">
                    {aiResult.spectral_centroid_hz} Hz · {aiResult.rms_db_fs} dBFS
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-ink-dim">
                  <span>Model: {aiResult.model_name} v{aiResult.model_version}</span>
                  <span>{aiResult.duration_seconds}s @ {aiResult.sample_rate} Hz</span>
                </div>
                <p className="border-t border-white/[0.06] pt-2 text-[11px] text-amber-200/85">
                  {aiResult.disclaimer}
                </p>
              </div>
            )}
          </div>

          {/* Measurement history */}
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
              <History className="h-4 w-4 text-lime-electric" />
              Saved Measurement History
            </div>
            <div className="mt-4 max-h-60 space-y-2 overflow-y-auto pr-1">
              {!user ? (
                <p className="text-xs text-ink-dim">Sign in to view your saved logs.</p>
              ) : history.length === 0 ? (
                <p className="text-xs text-ink-dim">No saved estimates yet.</p>
              ) : (
                history.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-navy/60 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-medium text-ink">{h.locality || "Kanpur"}</div>
                      <div className="text-ink-dim">
                        {h.duration_seconds}s · offset {h.calibration_offset >= 0 ? `+${h.calibration_offset}` : h.calibration_offset} dB
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-semibold text-lime-electric">{h.avg_db_a} dB(A)</div>
                      <div className="text-[11px] text-ink-dim">Peak {h.peak_db_a}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
