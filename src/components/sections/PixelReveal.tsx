"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";

interface PixelRevealProps {
  jacketSrc?: string;
  blueshirtSrc?: string;
  alt?: string;
}

export default function PixelReveal({
  jacketSrc = "/images/hero/anime-front.png",
  blueshirtSrc = "/images/hero/real-back.png",
  alt = "Ahmad Chamdan Yuwafin",
}: PixelRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jacketImgRef = useRef<HTMLImageElement | null>(null);
  const isImageLoadedRef = useRef(false);

  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  const [isReady, setIsReady] = useState(false);

  const redrawJacket = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx || !jacketImgRef.current) return;

    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(jacketImgRef.current, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  }, []);

  useEffect(() => {
    const img = new window.Image();
    img.src = jacketSrc;
    img.crossOrigin = "anonymous";
    img.onload = () => {
      jacketImgRef.current = img;
      isImageLoadedRef.current = true;
      setIsReady(true);
      resizeCanvas();
    };

    const resizeCanvas = () => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas || !jacketImgRef.current) return;

      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(dpr, dpr);
      }

      redrawJacket();
    };

    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [jacketSrc, redrawJacket]);

  useEffect(() => {
    if (!isReady) return;

    let animId: number;

    const render = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container || !jacketImgRef.current) {
        animId = requestAnimationFrame(render);
        return;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        animId = requestAnimationFrame(render);
        return;
      }

      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.drawImage(jacketImgRef.current, 0, 0, rect.width, rect.height);

      if (mouseRef.current.active) {
        const { x, y } = mouseRef.current;
        const radius = 130;
        const gridSize = 7;

        ctx.globalCompositeOperation = "destination-out";

        for (let dy = -radius; dy <= radius; dy += gridSize) {
          for (let dx = -radius; dx <= radius; dx += gridSize) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < radius) {
              const px = x + dx;
              const py = y + dy;
              const norm = dist / radius;

              let dotSize = gridSize;
              if (norm > 0.45) {
                dotSize = gridSize * (1 - (norm - 0.45) / 0.55);
              }

              if (dotSize > 0.8) {
                const offset = (gridSize - dotSize) / 2;
                ctx.beginPath();
                ctx.rect(px + offset, py + offset, dotSize, dotSize);
                ctx.fill();
              }
            }
          }
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => cancelAnimationFrame(animId);
  }, [isReady]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!containerRef.current || e.touches.length === 0) return;
    const touch = e.touches[0];
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
      active: true,
    };
  };

  const handleTouchEnd = () => {
    mouseRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchMove}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-full max-w-[480px] sm:max-w-[540px] md:max-w-[600px] aspect-[800/1050] mx-auto select-none cursor-crosshair overflow-visible"
    >
      {/* Layer 1 (Bottom): Real Photo (Revealed Layer) */}
      <div className="absolute inset-0 pointer-events-none scale-[1.03] origin-bottom">
        <Image
          src={blueshirtSrc}
          alt={`${alt} : Potret santri Khadimul Ilmi resmi`}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 600px"
          className="object-contain object-bottom drop-shadow-[0_18px_28px_rgba(36,26,21,0.22)]"
        />
      </div>

      {/* Immediate LCP Base Layer (Anime Front): 0 CLS */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
          isReady ? "opacity-0" : "opacity-100"
        }`}
      >
        <Image
          src={jacketSrc}
          alt={`${alt} : Ilustrasi santri Khadimul Ilmi bergaya anime`}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 600px"
          className="object-contain object-bottom drop-shadow-[0_18px_28px_rgba(36,26,21,0.22)]"
        />
      </div>

      {/* Layer 2 (Top): HTML Canvas with Jacket & Real-time Dither Cutout */}
      <canvas
        ref={canvasRef}
        aria-label={`${alt} : Kanvas interaktif senter piksel potret almamater dan santri`}
        className="absolute inset-0 w-full h-full pointer-events-auto"
        style={{ touchAction: "none" }}
      />

      {/* Bottom Edge Fade Mask */}
      <div
        className="absolute -bottom-1 left-0 right-0 h-28 bg-gradient-to-t from-[var(--bg-paper)] via-[var(--bg-paper)]/85 to-transparent pointer-events-none z-30 translate-y-[1px]"
        aria-hidden="true"
      />
    </div>
  );
}
