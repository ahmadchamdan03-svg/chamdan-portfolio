"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Home, Play, RotateCcw, Volume2, VolumeX, Award } from "lucide-react";

export default function NotFound() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const playBeep = (freq: number, type: OscillatorType = "sine", duration = 0.1) => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // AudioContext unavailable
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("santri_jump_highscore");
    if (saved) setHighScore(parseInt(saved, 10) || 0);
  }, []);

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    playBeep(440, "sine", 0.15);
  };

  useEffect(() => {
    if (!isPlaying) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let currentScore = 0;

    const player = {
      x: 50,
      y: 120,
      width: 24,
      height: 34,
      vy: 0,
      gravity: 0.65,
      jumpStrength: -10,
      isGrounded: true,
    };

    interface Obstacle {
      x: number;
      y: number;
      width: number;
      height: number;
    }

    const obstacles: Obstacle[] = [];
    let frameCount = 0;
    let speed = 4;

    const jump = () => {
      if (player.isGrounded) {
        player.vy = player.jumpStrength;
        player.isGrounded = false;
        playBeep(580, "triangle", 0.12);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };

    const handleTouch = (e: TouchEvent | MouseEvent) => {
      e.preventDefault();
      jump();
    };

    window.addEventListener("keydown", handleKeyDown);
    canvas.addEventListener("touchstart", handleTouch, { passive: false });
    canvas.addEventListener("mousedown", handleTouch);

    const groundY = 160;

    const loop = () => {
      frameCount++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Retro Paper canvas & Sepia Ink ground
      ctx.fillStyle = "#FBF5EA";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#E4D5BC";
      ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

      ctx.strokeStyle = "#241A15";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(canvas.width, groundY);
      ctx.stroke();

      player.vy += player.gravity;
      player.y += player.vy;
      if (player.y >= groundY - player.height) {
        player.y = groundY - player.height;
        player.vy = 0;
        player.isGrounded = true;
      }

      // Draw Santri (Peci Sepia, Koko Cream, Sarung Terracotta)
      ctx.fillStyle = "#241A15";
      ctx.fillRect(player.x + 4, player.y, 16, 7);

      ctx.fillStyle = "#E9C7B0";
      ctx.fillRect(player.x + 6, player.y + 7, 12, 9);

      ctx.fillStyle = "#FFFDF8";
      ctx.fillRect(player.x + 3, player.y + 16, 18, 10);
      ctx.strokeStyle = "#241A15";
      ctx.lineWidth = 1;
      ctx.strokeRect(player.x + 3, player.y + 16, 18, 10);

      ctx.fillStyle = "#A63D22";
      ctx.fillRect(player.x + 2, player.y + 26, 20, 8);

      if (frameCount % Math.max(70, 110 - Math.floor(currentScore / 50)) === 0) {
        const obsHeight = 22 + Math.random() * 12;
        obstacles.push({
          x: canvas.width,
          y: groundY - obsHeight,
          width: 18,
          height: obsHeight,
        });
      }

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.x -= speed;

        // Kitab Kuning Retro obstacle
        ctx.fillStyle = "#F2D68F";
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeStyle = "#241A15";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
        ctx.fillStyle = "#1E5266";
        ctx.fillRect(obs.x + 3, obs.y + 3, obs.width - 6, obs.height - 6);

        if (
          player.x < obs.x + obs.width &&
          player.x + player.width > obs.x &&
          player.y < obs.y + obs.height &&
          player.y + player.height > obs.y
        ) {
          playBeep(220, "sawtooth", 0.25);
          setIsPlaying(false);
          setGameOver(true);
          return;
        }

        if (obs.x + obs.width < 0) {
          obstacles.splice(i, 1);
          currentScore += 10;
          setScore(currentScore);
          setHighScore((prev) => {
            const nextMax = Math.max(prev, currentScore);
            localStorage.setItem("santri_jump_highscore", nextMax.toString());
            return nextMax;
          });
          if (currentScore % 100 === 0) {
            speed += 0.5;
            playBeep(880, "sine", 0.1);
          }
        }
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("keydown", handleKeyDown);
      canvas.removeEventListener("touchstart", handleTouch);
      canvas.removeEventListener("mousedown", handleTouch);
    };
  }, [isPlaying, soundEnabled]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[var(--bg-paper)] text-[var(--ink)]">
      <div className="relative max-w-lg w-full p-6 sm:p-8 retro-card text-center space-y-6">
        <div className="text-[var(--terra)] font-arabic font-bold text-2xl tracking-wide" dir="rtl">
          فَأَيْنَ تَذْهَبُونَ
        </div>

        <div>
          <div className="inline-block px-4 py-1 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] font-serif font-bold text-5xl sm:text-6xl shadow-[4px_4px_0_#241A15]">
            404
          </div>
          <h1 className="text-lg sm:text-xl font-serif font-bold text-[var(--ink)] mt-4">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-xs text-[var(--ink-muted)] mt-1 max-w-sm mx-auto">
            Sembari kembali ke jalur utama, bantu santri melompati tumpukan kitab klasik di mini-game ini.
          </p>
        </div>

        <div className="p-4 bg-[var(--bg-band)] border-2 border-[var(--border-ink)]">
          <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[var(--ink)] mb-2 px-1">
            <span className="flex items-center gap-1 text-[var(--terra)]">
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Skor: {score}</span>
            </span>
            <span>Tertinggi: {highScore}</span>
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="text-[var(--ink)] p-1 border border-[var(--border-ink)] bg-[var(--bg-card)]"
              aria-label="Toggle Suara Mini-Game"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="relative overflow-hidden border-2 border-[var(--border-ink)] bg-[#FBF5EA]">
            <canvas
              ref={canvasRef}
              width={420}
              height={180}
              className="w-full h-[180px] block cursor-pointer"
              onClick={() => {
                if (!isPlaying && !gameOver) startGame();
              }}
            />

            {!isPlaying && !gameOver && (
              <div className="absolute inset-0 bg-[#F4EBDC]/85 flex flex-col items-center justify-center p-4">
                <button
                  type="button"
                  onClick={startGame}
                  className="px-5 py-2.5 retro-btn-terra font-mono font-bold text-xs flex items-center gap-2 mb-2"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Mulai Main &quot;Santri Jump&quot;</span>
                </button>
                <span className="text-[10px] font-mono font-bold text-[#241A15]">
                  Tekan Spasi / Tap layar untuk lompat
                </span>
              </div>
            )}

            {gameOver && (
              <div className="absolute inset-0 bg-[#241A15]/85 flex flex-col items-center justify-center p-4 text-[#FFFDF8]">
                <span className="text-[#F2D68F] font-bold text-sm mb-1 font-mono">
                  GAME OVER!
                </span>
                <span className="text-xs mb-3 font-mono">
                  Skor Anda: <strong>{score}</strong>
                </span>
                <button
                  type="button"
                  onClick={startGame}
                  className="px-4 py-2 retro-btn-mustard font-mono font-bold text-xs flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Main Lagi</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 retro-btn-petrol font-mono font-bold text-xs uppercase"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Beranda Utama</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
