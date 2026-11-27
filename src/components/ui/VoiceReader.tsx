"use client";

import { useState, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface VoiceReaderProps {
  text: string;
  title: string;
}

export default function VoiceReader({ text, title }: VoiceReaderProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setSupported(true);
    }
  }, []);

  const handleToggle = () => {
    if (!supported) return;

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      window.speechSynthesis.cancel();
      const plainText = `${title}. ${text.replace(/[#*`_\[\]]/g, "")}`;
      const utterance = new SpeechSynthesisUtterance(plainText);
      utterance.lang = "id-ID";
      utterance.rate = 0.95;

      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-mono font-bold ${
        isPlaying ? "retro-btn-terra" : "retro-btn-outline"
      }`}
      aria-label={isPlaying ? "Hentikan pembacaan suara" : "Dengarkan artikel dengan narator suara"}
    >
      {isPlaying ? (
        <>
          <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Hentikan Suara</span>
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
          <span>Dengarkan Risalah</span>
        </>
      )}
    </button>
  );
}
