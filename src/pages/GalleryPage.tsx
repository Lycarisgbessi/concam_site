import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { ResilientImage } from '../components/ConcamMotifs';
import { HeroCarouselBackground, resolveSlidesFromIds, type HeroSlide } from '../components/HeroCarouselBackground';
import type { FamilleService, GalleryItem, MediaAsset, VitrineExperienceConfig } from '../types';

const PAGE_SIZE = 9;

const GALLERY_FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: 'gal-1',
    url: '/src/assets/images/salon_evenementiel_booth_1796348754790.jpg',
    alt: 'Stands modulaires et réalisations événementielles Agence CONCAM',
  },
  {
    id: 'gal-2',
    url: '/src/assets/images/pole_marquage_impression_1796348756355.jpg',
    alt: 'Objets publicitaires et marquage textile sur mesure CONCAM',
  },
  {
    id: 'gal-3',
    url: '/src/assets/images/signaletique_enseigne_1796348756503.jpg',
    alt: 'Enseignes lumineuses 3D et signalétique d’entreprise à Conakry',
  },
  {
    id: 'gal-4',
    url: '/src/assets/images/pole_creation_design_1796348754325.jpg',
    alt: 'Papeterie corporative et impression offset haute fidélité',
  },
];

export function GalleryPage({
  vitrine,
  vitrineMediaMap,
}: {
  vitrine?: VitrineExperienceConfig | null;
  vitrineMediaMap?: Record<string, MediaAsset>;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [families, setFamilies] = useState<Array<Pick<FamilleService, 'id' | 'slug' | 'nom'>>>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const familleFilter = searchParams.get('famille') || 'toutes';
  const typeFilter = searchParams.get('type') || 'tous';

  useEffect(() => {
    document.title = 'Galerie de réalisations — Agence CONCAM | Conakry';
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (familleFilter !== 'toutes') params.set('famille', familleFilter);
    if (typeFilter !== 'tous') params.set('type', typeFilter);
    apiFetch<{
      total: number;
      families: Array<Pick<FamilleService, 'id' | 'slug' | 'nom'>>;
      items: GalleryItem[];
    }>(`/api/galerie?${params.toString()}`)
      .then((res) => {
        setItems(res.items);
        setFamilies(res.families);
        setTotalCount(res.total);
        setVisibleCount(PAGE_SIZE);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [familleFilter, typeFilter]);

  const updateFilter = (key: 'famille' | 'type', value: string) => {
    const next = new URLSearchParams(searchParams);
    if ((key === 'famille' && value === 'toutes') || (key === 'type' && value === 'tous')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);

  const prevLightbox = useCallback(() => {
    setLightboxIdx((idx) => (idx === null ? null : (idx - 1 + items.length) % items.length));
  }, [items.length]);

  const nextLightbox = useCallback(() => {
    setLightboxIdx((idx) => (idx === null ? null : (idx + 1) % items.length));
  }, [items.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevLightbox();
      if (e.key === 'ArrowRight') nextLightbox();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, closeLightbox, prevLightbox, nextLightbox]);

  const displayedItems = items.slice(0, visibleCount);
  const activeItem = lightboxIdx !== null ? items[lightboxIdx] : null;
  const heroCarousel = vitrine?.hero_carousels?.['galerie'];
  const heroSlides = resolveSlidesFromIds(
    heroCarousel?.media_ids,
    vitrineMediaMap,
    GALLERY_FALLBACK_SLIDES,
  );

  return (
    <div>
      {/* Hero carrousel défilant */}
      <section className="relative min-h-[40vh] flex items-center justify-center overflow-hidden bg-[#1A1A1A] text-white">
        <HeroCarouselBackground
          slides={heroSlides}
          mode={heroCarousel?.mode ?? 'balayage'}
          intervalMs={heroCarousel?.interval_ms ?? 4000}
          parallaxOffset={35}
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <span className="inline-block px-3.5 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold uppercase tracking-wider mb-4 tabular-nums">
            {totalCount} réalisations présentées
          </span>
          <h1
            className="font-display font-extrabold text-white tracking-tight"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
          >
            Galerie de réalisations
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/85 max-w-2xl mx-auto">
            Découvrez nos productions réelles en impression, marquage, signalétique, stands événementiels et édition.
          </p>
        </div>
      </section>

      {/* Filtres en badges blancs à coins arrondis (§3.2 & §5.4) */}
      <section className="bg-[#F4F3F3] border-b border-black/8 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer par famille de services">
              <button
                type="button"
                onClick={() => updateFilter('famille', 'toutes')}
                className={`px-4 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                  familleFilter === 'toutes'
                    ? 'bg-[#B01E23] text-white border-[#B01E23]'
                    : 'bg-white text-[#1A1A1A] border-black/10 hover:border-[#B01E23]'
                }`}
              >
                Toutes les familles
              </button>
              {families.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => updateFilter('famille', f.slug)}
                  className={`px-4 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                    familleFilter === f.slug
                      ? 'bg-[#B01E23] text-white border-[#B01E23]'
                      : 'bg-white text-[#1A1A1A] border-black/10 hover:border-[#B01E23]'
                  }`}
                >
                  {f.nom}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2" role="group" aria-label="Filtrer par type de média">
              {[
                { id: 'tous', label: 'Tous médias' },
                { id: 'image', label: 'Photos' },
                { id: 'video', label: 'Vidéos' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateFilter('type', t.id)}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                    typeFilter === t.id
                      ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                      : 'bg-white text-[#1A1A1A] border-black/10 hover:border-[#1A1A1A]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Grille Masonry */}
      <section className="bg-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[4/3] bg-[#F4F3F3] rounded-xl animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 rounded-2xl bg-[#F4F3F3] border border-black/8">
              <p className="font-display text-lg font-bold text-[#1A1A1A]">
                Aucune réalisation trouvée pour ce filtre
              </p>
              <button
                type="button"
                onClick={() => setSearchParams({}, { replace: true })}
                className="mt-4 px-5 py-2.5 text-sm font-semibold text-white bg-[#B01E23] rounded-md cursor-pointer"
              >
                Afficher toute la galerie
              </button>
            </div>
          ) : (
            <>
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                {displayedItems.map((item, idx) => (
                  <article
                    key={item.id}
                    className="break-inside-avoid rounded-xl border border-black/10 bg-[#F4F3F3] overflow-hidden group"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      aria-label={`Agrandir ${item.titre}`}
                      className="block w-full text-left relative cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B01E23]"
                    >
                      <div className="relative overflow-hidden bg-white">
                        {item.media.type === 'video' ? (
                          <div className="aspect-video bg-[#1A1A1A] flex items-center justify-center relative">
                            <video
                              src={item.media.url}
                              preload="metadata"
                              muted
                              className="w-full h-full object-cover opacity-80"
                            />
                            <span className="absolute inset-0 flex items-center justify-center">
                              <span className="w-12 h-12 rounded-full bg-[#B01E23] text-white flex items-center justify-center shadow-lg">
                                <Play className="w-5 h-5 ml-0.5" />
                              </span>
                            </span>
                          </div>
                        ) : (
                          <ResilientImage
                            src={item.media.url}
                            alt={item.media.texte_alternatif || item.titre}
                            className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                      </div>
                      <div className="p-4 bg-white">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#B01E23]">
                          {item.famille?.nom ?? 'Réalisation'}
                        </span>
                        <h2 className="mt-1 font-display text-base font-bold text-[#1A1A1A]">
                          {item.titre}
                        </h2>
                        {item.legende && (
                          <p className="mt-1 text-xs text-[#1A1A1A]/70 line-clamp-2">{item.legende}</p>
                        )}
                      </div>
                    </button>
                  </article>
                ))}
              </div>

              {visibleCount < items.length && (
                <div className="mt-12 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="px-6 py-3 text-sm font-semibold text-white bg-[#1A1A1A] hover:bg-[#B01E23] rounded-md transition-colors cursor-pointer"
                  >
                    Charger plus de réalisations ({items.length - visibleCount} restantes)
                  </button>
                </div>
              )}
            </>
          )}

          {/* Appel à proposer son projet (§5.4) */}
          <div className="mt-16 rounded-2xl bg-[#F4F3F3] border border-black/10 p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#1A1A1A]">
                Proposez-nous votre prochain projet
              </h2>
              <p className="mt-1.5 text-sm text-[#1A1A1A]/75">
                Notre studio et nos ateliers de Kaloum produisent vos supports sur mesure dans les meilleurs délais.
              </p>
            </div>
            <Link
              to="/contact?intent=devis"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md whitespace-nowrap shrink-0"
            >
              <span>Demander un devis</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* Lightbox plein écran (§5.4) */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.titre}
          className="fixed inset-0 z-50 bg-black/92 text-white flex flex-col"
        >
          <div className="px-4 sm:px-6 h-16 flex items-center justify-between border-b border-white/10 shrink-0">
            <div className="text-xs sm:text-sm font-semibold text-white/80 tabular-nums">
              {activeItem.famille?.nom ?? 'Galerie'} · {(lightboxIdx ?? 0) + 1} / {items.length}
            </div>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Fermer la visionneuse"
              className="w-10 h-10 rounded-md hover:bg-white/10 inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 relative flex items-center justify-center p-4 sm:p-10 min-h-0">
            <button
              type="button"
              onClick={prevLightbox}
              aria-label="Visuel précédent"
              className="hidden sm:inline-flex absolute left-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 items-center justify-center cursor-pointer z-10"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="max-w-5xl max-h-full w-full flex flex-col items-center justify-center">
              {activeItem.media.type === 'video' ? (
                <video
                  src={activeItem.media.url}
                  controls
                  autoPlay
                  className="max-h-[65vh] w-auto rounded-lg shadow-2xl"
                />
              ) : (
                <img
                  src={activeItem.media.url}
                  alt={activeItem.media.texte_alternatif || activeItem.titre}
                  className="max-h-[65vh] w-auto object-contain rounded-lg shadow-2xl"
                />
              )}
            </div>

            <button
              type="button"
              onClick={nextLightbox}
              aria-label="Visuel suivant"
              className="hidden sm:inline-flex absolute right-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 items-center justify-center cursor-pointer z-10"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          <div className="px-4 sm:px-8 py-5 bg-black/70 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
            <div>
              <h3 className="font-display text-lg font-bold text-white">{activeItem.titre}</h3>
              <p className="text-xs sm:text-sm text-white/75 mt-0.5">{activeItem.legende}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex sm:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={prevLightbox}
                  aria-label="Précédent"
                  className="w-10 h-10 rounded-md bg-white/10 inline-flex items-center justify-center"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={nextLightbox}
                  aria-label="Suivant"
                  className="w-10 h-10 rounded-md bg-white/10 inline-flex items-center justify-center"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <Link
                to={`/contact?famille=${activeItem.famille?.slug ?? ''}&sujet=${encodeURIComponent(
                  `Demande similaire : ${activeItem.titre}`,
                )}`}
                onClick={closeLightbox}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md whitespace-nowrap"
              >
                <span>Demander un service similaire</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
