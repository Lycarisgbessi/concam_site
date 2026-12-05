import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Minimize2,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { advancePortraitVideoQueue } from '../shared/utils';
import type { MediaAsset, PortraitFlankSlotConfig } from '../types';

type DockStage = 'idle' | 'playing' | 'retracted';

export function PortraitVideoFlankDock({
  dock,
  mediaMap,
  sectionLabel,
  children,
}: {
  dock?: PortraitFlankSlotConfig;
  mediaMap: Record<string, MediaAsset>;
  sectionLabel: string;
  children: (compressed: boolean, triggerReplay?: () => void) => ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const autoTriggeredRef = useRef(false);

  const playableVideos = useMemo(() => {
    if (!dock || !dock.actif) return [];
    return (dock.videos ?? [])
      .map((item) => ({
        ...item,
        media: mediaMap[item.media_id],
      }))
      .filter((x) => Boolean(x.media?.url));
  }, [dock, mediaMap]);

  const [stage, setStage] = useState<DockStage>('idle');
  const [activeIdx, setActiveIdx] = useState(0);
  const [muted, setMuted] = useState(true);
  const [progressPct, setProgressPct] = useState(0);

  const isExpanded = stage === 'playing' && playableVideos.length > 0;
  const activeEntry = playableVideos[activeIdx] ?? playableVideos[0];

  // Auto-enter on scroll into viewport once per visit
  useEffect(() => {
    if (!dock?.actif || playableVideos.length === 0 || autoTriggeredRef.current) return;
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !autoTriggeredRef.current) {
          autoTriggeredRef.current = true;
          setActiveIdx(0);
          setProgressPct(0);
          setStage('playing');
          observer.disconnect();
        }
      },
      { threshold: 0.22 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [dock?.actif, playableVideos.length]);

  const handleVideoEnded = useCallback(() => {
    if (!dock) return;
    const step = advancePortraitVideoQueue({
      currentIndex: activeIdx,
      totalVideos: playableVideos.length,
      autoRetract: dock.auto_retract,
      loopPlaylist: dock.loop_playlist,
    });
    if (step.shouldRetract) {
      setStage('retracted');
      setActiveIdx(0);
      setProgressPct(0);
    } else {
      setActiveIdx(step.nextIndex);
      setProgressPct(0);
    }
  }, [activeIdx, dock, playableVideos.length]);

  const openDock = useCallback(() => {
    if (playableVideos.length === 0) return;
    setActiveIdx(0);
    setProgressPct(0);
    setStage('playing');
  }, [playableVideos.length]);

  const closeDock = useCallback(() => {
    setStage('retracted');
  }, []);

  useEffect(() => {
    if (!isExpanded || !videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current.play().catch(() => {});
  }, [isExpanded, activeIdx]);

  return (
    <div
      ref={containerRef}
      data-portrait-dock-id={dock?.id ?? 'none'}
      data-dock-stage={stage}
      data-active-video-index={activeIdx}
      data-video-count={playableVideos.length}
      className="relative"
    >
      {/* Subtle replay trigger bar when dock is retracted or idle */}
      {playableVideos.length > 0 && !isExpanded && (
        <div className="mb-5 flex justify-end">
          <button
            type="button"
            onClick={openDock}
            aria-label={`Lire les vidéos motion design — ${sectionLabel}`}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#1A1A1A] bg-white hover:bg-[#B01E23] hover:text-white border border-black/15 hover:border-[#B01E23] rounded-md transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-[#B01E23] group-hover:text-white" />
            <span>
              {stage === 'retracted'
                ? `Revoir la vitrine vidéo (${playableVideos.length})`
                : `Vitrine motion design (${playableVideos.length} vidéos)`}
            </span>
          </button>
        </div>
      )}

      {/* Split layout: Left content smoothly compresses horizontally while right-flank portrait player slides in */}
      <div className="flex flex-col lg:flex-row lg:items-start transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">
        <div className="flex-1 min-w-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">
          {children(isExpanded, openDock)}
        </div>

        {/* Right-flank portrait video showcase column */}
        {playableVideos.length > 0 && (
          <aside
            aria-label={`Vitrine vidéo portrait — ${sectionLabel}`}
            aria-hidden={!isExpanded}
            className={`shrink-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${
              isExpanded
                ? 'mt-8 lg:mt-0 lg:ml-8 w-full max-w-[300px] mx-auto lg:mx-0 lg:w-[290px] xl:w-[320px] max-h-[760px] opacity-100 translate-x-0'
                : 'w-0 max-h-0 lg:max-h-[760px] lg:w-0 lg:ml-0 opacity-0 translate-x-10 pointer-events-none'
            }`}
          >
            {isExpanded && activeEntry && activeEntry.media && (
              <div className="lg:sticky lg:top-24 rounded-2xl bg-[#1A1A1A] text-white border border-black/15 shadow-2xl overflow-hidden">
                {/* Crimson top rule */}
                <div className="h-1 w-full bg-[#B01E23]" aria-hidden="true" />

                {/* Header */}
                <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-white/10">
                  <div className="flex items-center gap-2 min-w-0">
                    <Film className="w-3.5 h-3.5 text-[#B01E23] shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/90 truncate">
                      {dock?.badge || 'Motion Design'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] font-mono-tabular text-white/70">
                      {activeIdx + 1}/{playableVideos.length}
                    </span>
                    <button
                      type="button"
                      onClick={closeDock}
                      aria-label="Ranger la vidéo portrait"
                      title="Ranger"
                      className="p-1.5 rounded bg-white/10 hover:bg-[#B01E23] text-white transition-colors cursor-pointer"
                    >
                      <Minimize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 9:16 Portrait Video Player */}
                <div className="relative aspect-[9/16] bg-black overflow-hidden">
                  <video
                    ref={videoRef}
                    key={`${activeEntry.id}-${activeEntry.media.id}`}
                    src={activeEntry.media.url}
                    autoPlay
                    muted={muted}
                    playsInline
                    onEnded={handleVideoEnded}
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget;
                      if (v.duration > 0) {
                        setProgressPct(Math.round((v.currentTime / v.duration) * 100));
                      }
                    }}
                    className="w-full h-full object-cover"
                  />

                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 via-black/50 to-transparent pointer-events-none"
                  />

                  {/* Mute / Unmute */}
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? 'Activer le son' : 'Couper le son'}
                    className="absolute top-3 right-3 w-8 h-8 rounded-md bg-black/55 hover:bg-black/80 text-white border border-white/20 inline-flex items-center justify-center cursor-pointer"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  {/* Caption & sequential controls */}
                  <div className="absolute inset-x-0 bottom-0 p-4 space-y-2.5">
                    <div>
                      <p className="font-display text-sm font-bold text-white leading-snug">
                        {activeEntry.titre}
                      </p>
                      {activeEntry.sous_titre && (
                        <p className="text-xs text-white/75 mt-0.5 line-clamp-2">
                          {activeEntry.sous_titre}
                        </p>
                      )}
                    </div>

                    {/* Clip playback progress bar */}
                    <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#B01E23] transition-all duration-150"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    {/* Multi-video sequence switcher */}
                    {playableVideos.length > 1 && (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1">
                          {playableVideos.map((pv, i) => (
                            <button
                              key={`${pv.id}-${i}`}
                              type="button"
                              onClick={() => {
                                setActiveIdx(i);
                                setProgressPct(0);
                              }}
                              aria-label={`Lire vidéo ${i + 1} : ${pv.titre}`}
                              className={`h-1.5 rounded-sm transition-all cursor-pointer ${
                                i === activeIdx ? 'w-5 bg-[#B01E23]' : 'w-2 bg-white/40 hover:bg-white/75'
                              }`}
                            />
                          ))}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveIdx(
                                (activeIdx - 1 + playableVideos.length) % playableVideos.length,
                              );
                              setProgressPct(0);
                            }}
                            aria-label="Vidéo précédente"
                            className="w-7 h-7 rounded bg-white/12 hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveIdx((activeIdx + 1) % playableVideos.length);
                              setProgressPct(0);
                            }}
                            aria-label="Vidéo suivante"
                            className="w-7 h-7 rounded bg-white/12 hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
