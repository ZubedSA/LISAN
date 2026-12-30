"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, Repeat, RotateCcw, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AudioPlayerProps {
  audioUrl?: string | null;
  fallbackArabicText?: string;
  initialSpeed?: number;
  autoPlay?: boolean;
  allowLoop?: boolean;
  label?: string;
  onPlayCountChange?: (count: number) => void;
}

export function AudioPlayer({
  audioUrl,
  fallbackArabicText,
  initialSpeed = 1.0,
  autoPlay = false,
  allowLoop = false,
  label = "Putar Audio",
  onPlayCountChange,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(initialSpeed);
  const [isLooping, setIsLooping] = useState(false);
  const [playCount, setPlayCount] = useState(0);

  const isLoopingRef = useRef(isLooping);
  useEffect(() => {
    isLoopingRef.current = isLooping;
  }, [isLooping]);

  const speedRef = useRef(speed);
  useEffect(() => {
    speedRef.current = speed;
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const isRealAudio = Boolean(
    audioUrl && !audioUrl.startsWith("tts://") && !audioUrl.startsWith("placeholder://")
  );

  const clearLoopTimer = () => {
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  };

  const speakFallback = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const text =
      fallbackArabicText ||
      (audioUrl?.startsWith("tts://") ? audioUrl.slice("tts://".length) : "");
    if (!text) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ar-SA";
    utterance.rate = speedRef.current;
    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => {
      if (isLoopingRef.current) {
        loopTimerRef.current = setTimeout(() => {
          if (isLoopingRef.current) {
            speakFallback();
          }
        }, 900);
      } else {
        setIsPlaying(false);
      }
    };
    utterance.onerror = () => setIsPlaying(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleToggle = () => {
    clearLoopTimer();
    if (isRealAudio && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.playbackRate = speed;
        audioRef.current.play().catch(() => setIsPlaying(false));
        setIsPlaying(true);
        const next = playCount + 1;
        setPlayCount(next);
        onPlayCountChange?.(next);
      }
      return;
    }

    const hasTtsSource = Boolean(
      fallbackArabicText || audioUrl?.startsWith("tts://")
    );
    if (hasTtsSource) {
      if (isPlaying && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
      } else {
        speakFallback();
        const next = playCount + 1;
        setPlayCount(next);
        onPlayCountChange?.(next);
      }
    }
  };

  const handleReplay = () => {
    clearLoopTimer();
    if (isRealAudio && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.playbackRate = speed;
      audioRef.current.play().catch(() => setIsPlaying(false));
      setIsPlaying(true);
      const next = playCount + 1;
      setPlayCount(next);
      onPlayCountChange?.(next);
    } else {
      speakFallback();
      const next = playCount + 1;
      setPlayCount(next);
      onPlayCountChange?.(next);
    }
  };

  useEffect(() => {
    if (autoPlay && isRealAudio && audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
    return () => {
      clearLoopTimer();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [autoPlay, isRealAudio, audioUrl, fallbackArabicText]);

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
      {isRealAudio && (
        <audio
          ref={audioRef}
          src={audioUrl ?? undefined}
          onPlay={() => setIsPlaying(true)}
          onEnded={() => {
            if (isLoopingRef.current && audioRef.current) {
              loopTimerRef.current = setTimeout(() => {
                if (isLoopingRef.current && audioRef.current) {
                  audioRef.current.currentTime = 0;
                  audioRef.current.play().catch(() => setIsPlaying(false));
                }
              }, 900);
            } else {
              setIsPlaying(false);
            }
          }}
          onPause={() => {
            if (!isLoopingRef.current) setIsPlaying(false);
          }}
        />
      )}

      <Button type="button" size="sm" variant="secondary" onClick={handleToggle}>
        {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        <span>{isPlaying ? "Jeda" : label}</span>
      </Button>

      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="h-8 w-8"
        onClick={handleReplay}
        title="Ulangi audio"
        aria-label="Ulangi audio"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </Button>

      {allowLoop && (
        <button
          type="button"
          onClick={() => setIsLooping((v) => !v)}
          title="Putar berulang (Loop) untuk latihan Shadowing"
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium cursor-pointer transition-colors ${
            isLooping
              ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
          }`}
        >
          <Repeat className="h-3.5 w-3.5" />
          <span>Loop</span>
        </button>
      )}

      <div className="flex items-center gap-1 border-l border-[var(--border-subtle)] pl-2">
        <Volume2 className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
        {[0.75, 1, 1.25].map((rate) => (
          <button
            key={rate}
            type="button"
            onClick={() => setSpeed(rate)}
            className={`rounded-md px-1.5 py-0.5 text-xs font-medium cursor-pointer transition-colors ${
              speed === rate
                ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            }`}
          >
            {rate}x
          </button>
        ))}
      </div>
    </div>
  );
}
