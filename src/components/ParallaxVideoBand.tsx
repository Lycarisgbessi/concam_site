import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { ParallaxLayer, RevealOnScroll, useMotionAllowed } from './MotionPrimitives';
import type { MediaAsset, ParallaxVideoSectionConfig } from '../types';

export function ParallaxVideoBand({
  config,
  media,
  compact = false,
}: {
  config: ParallaxVideoSectionConfig;
  media?: MediaAsset | null;
  compact?: boolean;
}) {
  const motionAllowed = useMotionAllowed();
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const videoUrl =
    media?.type === 'video' ? media.url : '/videos/concam-atelier-showreel.mp4';

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !config.actif) return;
    if (motionAllowed && !paused) {
      el.muted = true;
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [motionAllowed, paused, videoUrl, config.actif]);

  if (!config.actif) return null;

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setPaused(false);
    } else {
      el.pause();
      setPaused(true);
    }
  };

  return (
    <section
      aria-label={config.titre}
      data-parallax-video="true"
      className={`relative overflow-hidden bg-[#1A1A1A] text-white ${
        compact ? 'min-h-[340px] py-16' : 'min-h-[430px] lg:min-h-[500px] py-20 lg:py-28'
      } flex items-center`}
    >
      <ParallaxLayer offset={motionAllowed ? 72 : 0} className="absolute inset-0">
        <video
          ref={videoRef}
          src={videoUrl}
          autoPlay={motionAllowed}
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={(e) => {
            if (motionAllowed && !paused) {
              e.currentTarget.muted = true;
              e.currentTarget.play().catch(() => {});
            }
          }}
          poster="/src/assets/images/hero_concam_atelier_clean_1796349605526.jpg"
          className="w-full h-full object-cover scale-105"
        />
      </ParallaxLayer>

      {/* Measured dark contrast scrim + red geometric framing */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/82 via-black/68 to-black/75"
      />
      <div
        aria-hidden="true"
        className="hidden lg:block absolute left-0 top-0 bottom-0 w-1.5 bg-[#B01E23]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-3xl">
          <RevealOnScroll>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/90 bg-white/12 backdrop-blur-sm px-3.5 py-1.5 rounded-sm border border-white/20 mb-4">
              <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12,2 2,21 22,21" fill="#B01E23" />
              </svg>
              <span>{config.sur_titre}</span>
            </div>

            <h2
              className="font-display font-extrabold text-white tracking-tight leading-[1.1]"
              style={{ fontSize: 'clamp(1.75rem, 3.4vw, 3rem)' }}
            >
              {config.titre}
            </h2>

            <p className="mt-4 text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed max-w-2xl">
              {config.sous_titre}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={config.cta_href || '/services'}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md shadow-lg transition-colors whitespace-nowrap"
              >
                <span>{config.cta_label}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={paused ? 'Reprendre la vidéo en arrière-plan' : 'Mettre en pause la vidéo en arrière-plan'}
                className="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-white/12 hover:bg-white/22 border border-white/25 rounded-md backdrop-blur-sm transition-colors cursor-pointer"
              >
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                <span>{paused ? 'Lire la vidéo' : 'Pause vidéo'}</span>
              </button>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
