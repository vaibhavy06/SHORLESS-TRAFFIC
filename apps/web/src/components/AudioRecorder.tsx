"use client";

import React, { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Play, Pause, Trash2, AlertCircle } from "lucide-react";

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
  maxDuration?: number; // in seconds
}

export function AudioRecorder({ onRecordingComplete, maxDuration = 30 }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setDuration(0);
        onRecordingComplete(blob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setDuration((prev) => {
          if (prev >= maxDuration - 1) {
            stopRecording();
            return maxDuration;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      setError("Microphone access denied or not available. Please check permissions.");
      console.error("Error accessing microphone:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const playRecording = () => {
    if (audioRef.current && audioUrl) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const deleteRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setDuration(0);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-400/5 p-3 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!audioBlob ? (
        <div className="flex items-center justify-center rounded-2xl border border-dashed border-white/20 bg-navy/50 p-8">
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isRecording}
            className={`flex h-16 w-16 items-center justify-center rounded-full transition ${
              isRecording
                ? "bg-rose-500 hover:bg-rose-600 animate-pulse"
                : "bg-lime-electric hover:bg-lime-soft"
            }`}
          >
            {isRecording ? <MicOff className="h-6 w-6 text-white" /> : <Mic className="h-6 w-6 text-navy" />}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-navy/60 p-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={playRecording}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-lime-electric hover:bg-lime-soft transition"
            >
              {isPlaying ? <Pause className="h-5 w-5 text-navy" /> : <Play className="h-5 w-5 text-navy ml-0.5" />}
            </button>
            <div className="flex-1">
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-lime-electric transition-all duration-300"
                  style={{ width: isPlaying ? "100%" : "0%" }}
                />
              </div>
              <p className="mt-1 text-xs text-ink-dim">Audio recording ({formatTime(duration)})</p>
            </div>
            <button
              type="button"
              onClick={deleteRecording}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-rose-400/30 bg-rose-400/10 text-rose-400 hover:bg-rose-400/20 transition"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <audio ref={audioRef} src={audioUrl || ""} onEnded={() => setIsPlaying(false)} className="hidden" />
        </div>
      )}

      {isRecording && (
        <div className="flex items-center justify-between rounded-xl border border-amber-400/30 bg-amber-400/5 px-4 py-2">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
            <span className="text-xs text-amber-200">Recording... {formatTime(duration)} / {maxDuration}s</span>
          </div>
          <button
            type="button"
            onClick={stopRecording}
            className="text-xs font-medium text-ink-muted hover:text-ink"
          >
            Stop
          </button>
        </div>
      )}

      <p className="text-xs text-ink-dim">
        Microphone is only used when you press record. Audio is processed locally and uploaded with your explicit consent.
      </p>
    </div>
  );
}
