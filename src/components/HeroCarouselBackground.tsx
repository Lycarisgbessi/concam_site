import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { ResilientImage } from './ConcamMotifs';
import { ParallaxLayer, useMotionAllowed } from './MotionPrimitives';
import type { MediaAsset } from '../types';

export interface HeroSlide {
  id: string;
  url: string;
  alt: string;
  type?: 'image' | 'video';
}

export function HeroCarouselBackground({
  slides,
  mode = 'balayage',
  intervalMs = 4200,
  parallaxOffset = 45,
  emphasized = false,
  scrimClassName = 'bg-gradient-to-b from-black/72 via-black/58 to-black/82',
}: {
  slides: HeroSlide[];
  mode?: 'balayage' | 'fondu';
  intervalMs?: number;
  parallaxOffset?: number;
  emphasized?: boolean;
  scrimClassName?: string;
}) {
  const motionAllowed = useMotionAllowed();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeSlides =
    slides.length > 0
      ? slides
      : [
          {
            id: 'fallback-hero',
            url: '/src/assets/images/hero_concam_atelier_clean_1796349605526.jpg',
            alt: 'Atelier de création graphique et studio de production de l’Agence CONCAM à Conakry',
            type: 'image' as const,
          },
        ];

  useEffect(() => {
    setActiveIdx((idx) => (idx >= safeSlides.length ? 0 : idx));
  }, [safeSlides.length]);

  useEffect(() => {
    if (!motionAllowed || paused || safeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % safeSlides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [motionAllowed, paused, safeSlides.length, intervalMs]);

  const goPrev = () => setActiveIdx((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % safeSlides.length);

  return (
    <>
      <ParallaxLayer
        offset={motionAllowed && !paused ? parallaxOffset : 0}
        className="absolute inset-0"
      >
        {mode === 'balayage' ? (
          <div
            data-carousel-mode="balayage"
            data-active-slide={activeIdx}
            className="flex h-full w-full transition-transform ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
            style={{
              transform: `translate3d(-${activeIdx * 100}%, 0, 0)`,
              transitionDuration: emphasized ? '900ms' : '1100ms',
            }}
          >
            {safeSlides.map((slide, idx) => (
              <div
                key={`${slide.id}-${idx}`}
                className="relative w-full h-full shrink-0 overflow-hidden bg-[#1A1A1A]"
              >
                {slide.type === 'video' ? (
                  <video
                    src={slide.url}
                    autoPlay={!paused && motionAllowed}
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover scale-105"
                  />
                ) : (
                  <ResilientImage
                    src={slide.url}
                    alt={slide.alt}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    className={`w-full h-full object-cover transition-transform duration-[4500ms] ease-out ${
                      motionAllowed && !paused && idx === activeIdx ? 'scale-[1.08]' : 'scale-100'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        ) : (
          <div data-carousel-mode="fondu" data-active-slide={activeIdx} className="relative w-full h-full">
            {safeSlides.map((slide, idx) => (
              <div
                key={`${slide.id}-${idx}`}
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  idx === activeIdx ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              >
                {slide.type === 'video' ? (
                  <video
                    src={slide.url}
                    autoPlay={!paused && motionAllowed}
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover scale-105"
                  />
                ) : (
                  <ResilientImage
                    src={slide.url}
                    alt={slide.alt}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </ParallaxLayer>

      {/* Scrim for guaranteed AA contrast over sweeping imagery */}
      <div aria-hidden="true" className={`absolute inset-0 pointer-events-none ${scrimClassName}`} />

      {/* Subtle sweeping indicators + controls */}
      {safeSlides.length > 1 && (
        <div className="absolute bottom-4 right-4 sm:bottom-5 sm:right-6 z-20 flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-black/55 backdrop-blur-sm border border-white/15">
            {safeSlides.map((s, idx) => (
              <button
                key={`${s.id}-dot-${idx}`}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Afficher la diapositive ${idx + 1} sur ${safeSlides.length}`}
                className={`h-1.5 rounded-sm transition-all cursor-pointer ${
                  idx === activeIdx ? 'w-6 bg-[#B01E23]' : 'w-2 bg-white/45 hover:bg-white/80'
                }`}
              />
            ))}
            <span className="ml-1.5 text-[11px] font-mono-tabular text-white/80">
              {activeIdx + 1}/{safeSlides.length}
            </span>
          </div>

          <button
            type="button"
            onClick={goPrev}
            aria-label="Image précédente du bandeau"
            className="w-8 h-8 rounded-md bg-black/55 hover:bg-black/80 text-white border border-white/20 inline-flex items-center justify-center cursor-pointer backdrop-blur-sm"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Image suivante du bandeau"
            className="w-8 h-8 rounded-md bg-black/55 hover:bg-black/80 text-white border border-white/20 inline-flex items-center justify-center cursor-pointer backdrop-blur-sm"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Reprendre le défilement du bandeau' : 'Mettre en pause le défilement du bandeau'}
            className="inline-flex items-center gap-1 px-2.5 h-8 rounded-md bg-black/55 hover:bg-black/80 text-white text-xs font-medium border border-white/20 cursor-pointer backdrop-blur-sm"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{paused ? 'Lire' : 'Pause'}</span>
          </button>
        </div>
      )}
    </>
  );
}

export function resolveSlidesFromIds(
  mediaIds: string[] | undefined,
  mediaMap: Record<string, MediaAsset> | undefined,
  fallbackSlides: HeroSlide[],
): HeroSlide[] {
  if (!mediaIds || mediaIds.length === 0 || !mediaMap) return fallbackSlides;
  const resolved: HeroSlide[] = [];
  for (const id of mediaIds) {
    const asset = mediaMap[id];
    if (asset) {
      resolved.push({
        id: asset.id,
        url: asset.url,
        alt: asset.texte_alternatif || asset.nom_fichier,
        type: asset.type,
      });
    }
  }
  return resolved.length > 0 ? resolved : fallbackSlides;
}
