"use client";

import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Save, ShieldAlert } from "lucide-react";

interface LiveNoiseMeterProps {
  onSave?: (stats: { avgDb: number; peakDb: number; durationSec: number; calibrationOffset: number }) => Promise<void> | void;
  compact?: boolean;
}

export function LiveNoiseMeter({ onSave, compact = false }: LiveNoiseMeterProps) {
  const [active, setActive] = useState(false);
  const [currentDb, setCurrentDb] = useState<number | null>(null);
  const [avgDb, setAvgDb] = useState<number | null>(null);
  const [peakDb, setPeakDb] = useState<number | null>(null);
  const [durationSec, setDurationSec] = useState(0);
  const [calibration, setCalibration] = useState(0);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const samplesRef = useRef<number[]>([]);
  const peakRef = useRef<number>(0);

  const stopMonitoring = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setActive(false);
  };

  useEffect(() => {
    return () => stopMonitoring();
  }, []);

  const startMonitoring = async () => {
    setError(null);
    if (!consent) {
      setError("Please confirm microphone consent before starting a local acoustic estimate.");
      return;
    }
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Microphone API is unavailable in this browser context.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      streamRef.current = stream;
      const audioCtx = new AudioContext();
      ctxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      const data = new Float32Array(analyser.fftSize);
      samplesRef.current = [];
      peakRef.current = 0;
      startTimeRef.current = Date.now();
      setActive(true);
      setDurationSec(0);

      const tick = () => {
        analyser.getFloatTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          sumSq += data[i] * data[i];
        }
        const rms = Math.sqrt(sumSq / data.length);
        // Convert digital RMS to rough uncalibrated dB(A)-like ambient estimate
        const dbfs = 20 * Math.log10(Math.max(rms, 1e-6));
        const estimated = Math.max(20, Math.min(130, 94 + dbfs + calibration));

        samplesRef.current.push(estimated);
        if (estimated > peakRef.current) peakRef.current = estimated;
        const avg = samplesRef.current.reduce((a, b) => a + b, 0) / samplesRef.current.length;

        setCurrentDb(Math.round(estimated * 10) / 10);
        setAvgDb(Math.round(avg * 10) / 10);
        setPeakDb(Math.round(peakRef.current * 10) / 10);
        setDurationSec(Math.floor((Date.now() - startTimeRef.current) / 1000));

        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setError("Microphone permission denied or no audio input device found.");
    }
  };

  const handleSave = async () => {
    if (!onSave || avgDb === null || peakDb === null || durationSec < 1) return;
    setSaving(true);
    try {
      await onSave({ avgDb, peakDb, durationSec, calibrationOffset: calibration });
    } finally {
      setSaving(false);
    }
  };

  const displayDb = active && currentDb !== null ? currentDb : avgDb;
  const ringPercent = displayDb ? Math.max(4, Math.min(100, ((displayDb - 25) / 85) * 100)) : 0;
  const radius = compact ? 64 : 88;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (ringPercent / 100) * circumference;

  const zoneLabel = !active && displayDb === null
    ? "Inactive"
    : (displayDb ?? 0) >= 80
      ? "Very Loud"
      : (displayDb ?? 0) >= 65
        ? "Elevated"
        : (displayDb ?? 0) >= 50
          ? "Moderate"
          : "Quiet";

  const zoneColor =
    zoneLabel === "Very Loud"
      ? "#F97316"
      : zoneLabel === "Elevated"
        ? "#FACC15"
        : zoneLabel === "Inactive"
          ? "#475569"
          : "#C6F36B";

  return (
    <div className="glass-panel rounded-3xl p-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="badge border-white/10 bg-white/5 text-ink-muted">
            {active ? (
              <span className="h-2 w-2 rounded-full bg-lime-electric animate-pulse" />
            ) : (
              <span className="h-2 w-2 rounded-full bg-slate-500" />
            )}
            {active ? "Monitoring Active" : "Monitoring Inactive"}
          </span>
          <h3 className="mt-2 font-display text-lg font-semibold text-ink">
            Ambient Noise Estimator
          </h3>
        </div>
        <span className="text-xs text-ink-dim">Est. dB(A)</span>
      </div>

      {/* Circular meter */}
      <div className="my-6 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          <svg
            width={(radius + 16) * 2}
            height={(radius + 16) * 2}
            className="-rotate-90"
          >
            <circle
              cx={radius + 16}
              cy={radius + 16}
              r={radius}
              stroke="rgba(148,163,184,0.14)"
              strokeWidth="12"
              fill="transparent"
            />
            <circle
              cx={radius + 16}
              cy={radius + 16}
              r={radius}
              stroke={zoneColor}
              strokeWidth="12"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-150"
            />
          </svg>
          <div className="absolute flex flex-col items-center text-center">
            <span className={`font-display font-bold tabular-nums text-ink ${compact ? "text-3xl" : "text-5xl"}`}>
              {displayDb !== null ? displayDb.toFixed(1) : "--"}
            </span>
            <span className="mt-0.5 text-xs uppercase tracking-widest text-ink-muted">
              {zoneLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl border border-white/[0.06] bg-navy/60 p-3">
          <div className="text-[11px] text-ink-dim">Avg est.</div>
          <div className="mt-0.5 text-sm font-semibold tabular-nums text-ink">
            {avgDb !== null ? `${avgDb} dB` : "--"}
          </div>
        </div>
        <div className="rounded-2xl border border-white/[0.06] bg-navy/60 p-3">
          <div className="text-[11px] text-ink-dim">Peak est.</div>
          <div className="mt-0.5 text-sm font-semibold tabular-nums text-cyan-soft">
            {peakDb !== null ? `${peakDb} dB` : "--"}
          </div>
        </div>
        <div className="rounded-2xl border border-white/[0.06] bg-navy/60 p-3">
          <div className="text-[11px] text-ink-dim">Duration</div>
          <div className="mt-0.5 text-sm font-semibold tabular-nums text-ink">
            {durationSec}s
          </div>
        </div>
      </div>

      {!compact && (
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <label htmlFor="cal-offset">Calibration offset</label>
            <span className="font-mono text-ink">{calibration >= 0 ? `+${calibration}` : calibration} dB</span>
          </div>
          <input
            id="cal-offset"
            type="range"
            min={-15}
            max={15}
            step={0.5}
            value={calibration}
            onChange={(e) => setCalibration(parseFloat(e.target.value))}
            disabled={active}
            className="w-full accent-lime-electric"
          />

          <label className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-navy/40 p-3 text-xs text-ink-muted cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 accent-lime-electric"
            />
            <span>
              I consent to temporary local microphone sampling to estimate ambient sound level.
              No raw audio is recorded or uploaded automatically.
            </span>
          </label>
        </div>
      )}

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {!active ? (
          <button onClick={startMonitoring} className="btn-primary flex-1">
            <Mic className="h-4 w-4" />
            Start Measurement
          </button>
        ) : (
          <button
            onClick={stopMonitoring}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-400"
          >
            <MicOff className="h-4 w-4" />
            Stop Measurement
          </button>
        )}

        {onSave && !active && avgDb !== null && durationSec >= 1 && (
          <button onClick={handleSave} disabled={saving} className="btn-secondary">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Log"}
          </button>
        )}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-ink-dim">
        Consumer microphones are uncalibrated; displayed values are estimates unless validated against a Class 1/2 sound-level meter.
      </p>
    </div>
  );
}
