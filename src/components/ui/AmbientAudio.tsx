"use client";

import { useState, useRef, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { triggerHaptic } from "@/components/providers/PWAProvider";

export default function AmbientAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startAmbient = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const frequencies = [216, 288, 324, 384, 432, 576];
      let step = 0;

      const playChime = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        const freq = frequencies[step % frequencies.length];
        step++;

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 1.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4.5);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 4.6);
      };

      playChime();
      timerRef.current = setInterval(playChime, 4000);
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const stopAmbient = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsPlaying(false);
  };

  const toggle = () => {
    triggerHaptic(20);
    if (isPlaying) {
      stopAmbient();
    } else {
      startAmbient();
    }
  };

  useEffect(() => {
    return () => {
      stopAmbient();
    };
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      className={`flex items-center justify-center w-9 h-9 border-2 border-[var(--border-ink)] transition-colors shadow-[2px_2px_0_var(--border-ink)] ${
        isPlaying
          ? "bg-[var(--terra)] text-[#FFFDF8]"
          : "bg-[var(--bg-band)] text-[var(--ink)] hover:bg-[#F2D68F] hover:text-[#241A15]"
      }`}
      aria-label={isPlaying ? "Matikan Musik Latar (Ambient)" : "Nyalakan Musik Latar (Ambient)"}
      title={isPlaying ? "Matikan Musik Latar (Ambient)" : "Nyalakan Musik Latar (Ambient)"}
    >
      {isPlaying ? (
        <Volume2 className="w-4 h-4" aria-hidden="true" />
      ) : (
        <VolumeX className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );
}
