"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { GalleryItem } from "@/types/database";
import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

interface GallerySectionProps {
  lang?: "ID" | "EN" | "AR";
}

export default function GallerySection({ lang = "ID" }: GallerySectionProps) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [rotation, setRotation] = useState(0);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const currentRotation = useRef(0);

  useEffect(() => {
    async function fetchGallery() {
      try {
        const { data, error } = await supabase
          .from("gallery")
          .select("*")
          .order("created_at", { ascending: true });

        if (!error && data && data.length > 0) {
          setItems(data);
        } else {
          setItems([
            {
              id: "1",
              title: "Sistem Presensi & Scanner Gerbang Haflah",
              image_url: "/images/projects/haflah-presensi.png",
              created_at: new Date().toISOString(),
            },
            {
              id: "2",
              title: "Portal Wisuda Akbar & AI Guide A'lawna",
              image_url: "/images/projects/alawna-portal.png",
              created_at: new Date().toISOString(),
            },
            {
              id: "3",
              title: "Bazar Stan Muktamar NU Ke-35 Dzaween Press",
              image_url: "/images/projects/dzaween-sales.png",
              created_at: new Date().toISOString(),
            },
            {
              id: "4",
              title: "Portal Undangan Digital Interaktif Wali Santri",
              image_url: "/images/projects/undangan-digital.png",
              created_at: new Date().toISOString(),
            },
          ]);
        }
      } catch (e) {
        console.error("Gallery fetch error:", e);
      } finally {
        setLoading(false);
      }
    }

    fetchGallery();
  }, []);

  const count = items.length || 4;
  const angleStep = 360 / count;

  const nextSlide = () => {
    const newIdx = (activeIndex + 1) % count;
    setActiveIndex(newIdx);
    setRotation((prev) => prev - angleStep);
    currentRotation.current -= angleStep;
  };

  const prevSlide = () => {
    const newIdx = (activeIndex - 1 + count) % count;
    setActiveIndex(newIdx);
    setRotation((prev) => prev + angleStep);
    currentRotation.current += angleStep;
  };

  const handlePointerDown = (clientX: number) => {
    isDragging.current = true;
    startX.current = clientX;
  };

  const handlePointerMove = (clientX: number) => {
    if (!isDragging.current) return;
    const deltaX = clientX - startX.current;
    if (Math.abs(deltaX) > 40) {
      if (deltaX > 0) {
        prevSlide();
      } else {
        nextSlide();
      }
      isDragging.current = false;
    }
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

  const radius = 320;

  return (
    <section
      id="gallery"
      className="py-24 sm:py-28 bg-[var(--bg-ticket)] text-[var(--ink)] border-b-2 border-[var(--border-ink)] relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block mb-3 px-3 py-1 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] font-mono font-bold text-xs uppercase tracking-widest text-[var(--ink)] shadow-[2px_2px_0_var(--border-ink)]">
              05 / LEMBAR KONTAK &amp; DOKUMENTASI
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight">
              {lang === "ID" ? "Jejak Rekam & Arsip Visual" : "Visual Archive & Milestones"}
            </h2>
          </div>
        </Reveal>

        {/* 3D Contact-Sheet Carousel Stage */}
        <div
          className="relative w-full h-[460px] sm:h-[520px] flex items-center justify-center select-none cursor-grab active:cursor-grabbing"
          style={{ perspective: "1100px" }}
          onMouseDown={(e) => handlePointerDown(e.clientX)}
          onMouseMove={(e) => handlePointerMove(e.clientX)}
          onMouseUp={handlePointerUp}
          onTouchStart={(e) => handlePointerDown(e.touches[0].clientX)}
          onTouchMove={(e) => handlePointerMove(e.touches[0].clientX)}
          onTouchEnd={handlePointerUp}
        >
          <div
            className="relative w-[280px] sm:w-[340px] h-[360px] sm:h-[400px] transition-transform duration-700 ease-out"
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateY(${rotation}deg)`,
            }}
          >
            {items.map((item, idx) => {
              const itemAngle = idx * angleStep;
              const isSelected = idx === activeIndex;

              return (
                <button
                  type="button"
                  key={item.id}
                  aria-label={`Pilih arsip foto ${idx + 1}: ${item.title}`}
                  className="absolute inset-0 text-left overflow-hidden border-2 transition-all duration-300 bg-[var(--bg-card)] p-0"
                  style={{
                    transform: `rotateY(${itemAngle}deg) translateZ(${radius}px)`,
                    borderColor: isSelected ? "var(--terra)" : "var(--border-ink)",
                    boxShadow: isSelected
                      ? "6px 6px 0 var(--terra)"
                      : "4px 4px 0 var(--border-ink)",
                    backfaceVisibility: "hidden",
                  }}
                  onClick={() => {
                    const diff = idx - activeIndex;
                    setActiveIndex(idx);
                    setRotation((prev) => prev - diff * angleStep);
                    currentRotation.current -= diff * angleStep;
                  }}
                >
                  <div className="relative w-full h-full bg-[var(--bg-card)] group flex flex-col">
                    <div className="relative flex-1 w-full bg-[var(--bg-band)] overflow-hidden border-b-2 border-[var(--border-ink)]">
                      <Image
                        src={item.image_url}
                        alt={`Dokumentasi arsip visual: ${item.title}`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 280px, 340px"
                      />
                    </div>
                    <div className="p-4 bg-[var(--bg-card)]">
                      <div className="inline-block px-2 py-0.5 bg-[#F2D68F] text-[#241A15] border border-[#241A15] text-[10px] font-mono font-bold mb-1.5">
                        PLAT {String(idx + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                      </div>
                      <h3 className="text-sm font-serif font-bold text-[var(--ink)] line-clamp-2">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Carousel Controls Bar */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-xl mx-auto p-4 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-[#F2D68F] border-2 border-[#241A15] flex items-center justify-center text-[#241A15] shrink-0">
              <ImageIcon className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-[var(--ink-muted)] font-mono font-bold">
                {String(activeIndex + 1).padStart(2, "0")} OF {String(count).padStart(2, "0")}
              </div>
              <div className="text-sm font-serif font-bold text-[var(--ink)] line-clamp-1">
                {items[activeIndex]?.title || "Dokumentasi Portofolio"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Foto Sebelumnya"
              className="p-2.5 retro-btn-outline"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Foto Selanjutnya"
              className="p-2.5 retro-btn-terra"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
