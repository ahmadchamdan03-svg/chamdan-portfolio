"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
  age: number;
}

export default function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const trail: Point[] = [];
    const maxTrail = 24;
    const mouse = { x: -100, y: -100 };
    let hasMoved = false;

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      hasMoved = true;
      trail.unshift({ x: mouse.x, y: mouse.y, age: 0 });
      if (trail.length > maxTrail) {
        trail.pop();
      }
    };
    window.addEventListener("mousemove", handleMouseMove);

    let animationId: number;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (hasMoved && trail.length > 1) {
        for (let i = 0; i < trail.length; i++) {
          trail[i].age += 1;
        }

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        for (let i = 0; i < trail.length - 1; i++) {
          const p1 = trail[i];
          const p2 = trail[i + 1];
          const ratio = i / (trail.length - 1);

          // Fountain-pen ink trail from Terracotta (#A63D22) to Sepia (#241A15)
          const r = Math.round(166 + (36 - 166) * ratio);
          const g = Math.round(61 + (26 - 61) * ratio);
          const b = Math.round(34 + (21 - 34) * ratio);
          const alpha = Math.max(0, (1 - ratio) * 0.45);

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineWidth = Math.max(1, (1 - ratio) * 4);
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          ctx.stroke();
        }

        if (trail.length > 0) {
          const head = trail[0];
          ctx.beginPath();
          ctx.arc(head.x, head.y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(166, 61, 34, 0.75)";
          ctx.fill();
        }

        ctx.restore();
      }

      animationId = requestAnimationFrame(render);
    };
    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[99]"
    />
  );
}
