import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { DotGridTexture, ResilientImage } from '../components/ConcamMotifs';
import { RevealOnScroll } from '../components/MotionPrimitives';
import {
  HeroCarouselBackground,
  resolveSlidesFromIds,
  type HeroSlide,
} from '../components/HeroCarouselBackground';
import { ParallaxVideoBand } from '../components/ParallaxVideoBand';
import type {
  FamilleService,
  MediaAsset,
  ParallaxVideoSectionConfig,
  VitrineExperienceConfig,
} from '../types';

const SERVICES_FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: 'srv-1',
    url: '/src/assets/images/pole_creation_design_1796348754325.jpg',
    alt: 'Papeterie d’entreprise, cartes de visite et édition studio CONCAM',
    type: 'image',
  },
  {
    id: 'srv-2',
    url: '/src/assets/images/pole_marquage_impression_1796348756355.jpg',
    alt: 'Objets publicitaires personnalisés, textiles brodés et gravure laser',
    type: 'image',
  },
  {
    id: 'srv-3',
    url: '/src/assets/images/salon_evenementiel_booth_1796348754790.jpg',
    alt: 'Stands modulaires d’exposition et affichage grand format à Conakry',
    type: 'image',
  },
  {
    id: 'srv-4',
    url: '/src/assets/images/signaletique_enseigne_1796348756503.jpg',
    alt: 'Signalétique directionnelle, totems et enseignes LED 3D',
    type: 'image',
  },
  {
    id: 'srv-5',
    url: '/src/assets/images/hero_concam_atelier_clean_1796349605526.jpg',
    alt: 'Atelier d’impression et finition de l’Agence CONCAM',
    type: 'image',
  },
  {
    id: 'srv-6',
    url: '/src/assets/images/magazine_reussite_cover_1796348757234.jpg',
    alt: 'Presse, édition et magazine Réussite CONCAM',
    type: 'image',
  },
];

const DEFAULT_SERVICES_PARALLAX: ParallaxVideoSectionConfig = {
  id: 'px-services-atelier',
  actif: true,
  placement: 'services_bandeau',
  sur_titre: 'Production 100 % internalisée à Conakry',
  titre: 'Maîtrise technique sur 68 supports personnalisables',
  sous_titre:
    'Chaque commande est calibrée dans nos ateliers de Manquepas avec contrôle colorimétrique et validation BAT avant tirage.',
  cta_label: 'Demander un devis sur mesure',
  cta_href: '/contact?intent=devis',
  media_id: '11111111-1111-4111-8111-111111111201',
};

export function ServicesIndexPage({
  families,
  vitrine,
  vitrineMediaMap,
}: {
  families: FamilleService[];
  vitrine?: VitrineExperienceConfig | null;
  vitrineMediaMap?: Record<string, MediaAsset>;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPole = searchParams.get('pole') || 'tous';
  const [poleFilter, setPoleFilter] = useState(initialPole);
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title = 'Services — 7 familles et 68 solutions | Agence CONCAM';
  }, []);

  useEffect(() => {
    const p = searchParams.get('pole');
    if (p) setPoleFilter(p);
  }, [searchParams]);

  const handlePoleChange = (next: string) => {
    setPoleFilter(next);
    if (next === 'tous') {
      searchParams.delete('pole');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ pole: next }, { replace: true });
    }
  };

  const filteredFamilies = useMemo(() => {
    return families.filter((f) => {
      if (poleFilter === 'creation' && f.pole !== 'Création et Design') return false;
      if (poleFilter === 'marquage' && f.pole !== 'Marquage et Impression') return false;
      return true;
    });
  }, [families, poleFilter]);

  const matchingSubServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: Array<{ famSlug: string; famNom: string; slug: string; nom: string; description: string }> = [];
    for (const fam of families) {
      for (const s of fam.sous_services ?? []) {
        if (
          s.nom.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          fam.nom.toLowerCase().includes(q)
        ) {
          results.push({
            famSlug: fam.slug,
            famNom: fam.nom,
            slug: s.slug,
            nom: s.nom,
            description: s.description,
          });
        }
      }
    }
    return results;
  }, [families, query]);

  const totalSolutions = useMemo(
    () => families.reduce((acc, f) => acc + f.sous_services_count, 0),
    [families],
  );

  const heroCarousel = vitrine?.hero_carousels?.['services'];
  const heroSlides = resolveSlidesFromIds(
    heroCarousel?.media_ids,
    vitrineMediaMap,
    SERVICES_FALLBACK_SLIDES,
  );
  const servicesParallax =
    vitrine?.parallax_videos?.find((p) => p.placement === 'services_bandeau') ??
    DEFAULT_SERVICES_PARALLAX;
  const servicesParallaxMedia = servicesParallax.media_id
    ? vitrineMediaMap?.[servicesParallax.media_id] ?? null
    : null;

  return (
    <div>
      {/* Hero carrousel accentué en mode balayage */}
      <section className="relative min-h-[44vh] flex items-center justify-center overflow-hidden bg-[#1A1A1A] text-white">
        <HeroCarouselBackground
          slides={heroSlides}
          mode={heroCarousel?.mode ?? 'balayage'}
          intervalMs={heroCarousel?.interval_ms ?? 3600}
          parallaxOffset={42}
          emphasized
          scrimClassName="bg-gradient-to-b from-black/72 via-black/62 to-black/80"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <span className="inline-block px-3.5 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold uppercase tracking-wider mb-4">
            Catalogue officiel · 7 familles · <span className="tabular-nums">{totalSolutions}</span> solutions
          </span>
          <h1
            className="font-display font-extrabold text-white tracking-tight"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
          >
            Nos domaines d’expertise
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/85 max-w-2xl mx-auto">
            Parcourez nos sept familles de services, comparez les finitions disponibles et accédez en un clic à votre demande de devis.
          </p>
        </div>
      </section>

      {/* Filtres pôles + Recherche rapide dans les 68 solutions */}
      <section className="bg-white border-b border-black/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer par pôle">
            {[
              { id: 'tous', label: 'Toutes les familles (7)' },
              { id: 'creation', label: 'Création et Design' },
              { id: 'marquage', label: 'Marquage et Impression' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handlePoleChange(tab.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  poleFilter === tab.id
                    ? 'bg-[#B01E23] text-white border-[#B01E23]'
                    : 'bg-[#F4F3F3] text-[#1A1A1A] border-black/10 hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <label htmlFor="service-search" className="sr-only">
              Rechercher un sous-service parmi les 68 solutions
            </label>
            <Search
              className="w-4 h-4 text-[#1A1A1A]/50 absolute left-3.5 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
            />
            <input
              id="service-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher (ex: roll-up, clé USB, enseigne...)"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-black/15 bg-[#F4F3F3]/60 focus:bg-white focus:outline-none focus:border-[#B01E23]"
            />
          </div>
        </div>
      </section>

      {/* Résultats de recherche instantanée */}
      {query.trim().length >= 2 && (
        <section className="bg-[#F4F3F3] border-b border-black/8 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-lg font-bold text-[#1A1A1A] mb-5">
              Résultats pour « {query.trim()} » ({matchingSubServices.length})
            </h2>
            {matchingSubServices.length === 0 ? (
              <p className="text-sm text-[#1A1A1A]/75">
                Aucune fiche ne correspond directement à cette recherche. Consultez les 7 familles ci-dessous ou{' '}
                <Link to="/contact" className="text-[#B01E23] font-semibold underline">
                  décrivez votre besoin sur mesure
                </Link>
                .
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {matchingSubServices.map((item) => (
                  <Link
                    key={`${item.famSlug}-${item.slug}`}
                    to={`/services/${item.famSlug}/${item.slug}`}
                    className="bg-white rounded-xl border border-black/8 p-5 hover:border-[#B01E23] transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-xs font-semibold text-[#B01E23]">{item.famNom}</span>
                      <h3 className="mt-1 font-display text-base font-bold text-[#1A1A1A]">
                        {item.nom}
                      </h3>
                      <p className="mt-2 text-xs text-[#1A1A1A]/75 line-clamp-2">{item.description}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#B01E23]">
                      Voir la fiche <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Grille des 7 familles */}
      <section className="bg-[#F4F3F3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredFamilies.map((fam, idx) => (
            <RevealOnScroll key={fam.id} delay={idx * 0.04}>
              <article className="group h-full flex flex-col bg-white rounded-2xl border border-black/8 overflow-hidden hover:border-[#B01E23]/40 transition-colors">
                <Link
                  to={`/services/${fam.slug}`}
                  className="relative aspect-[4/3] bg-[#F4F3F3] overflow-hidden block"
                >
                  <DotGridTexture className="absolute inset-0 opacity-40" />
                  <ResilientImage
                    src={fam.media_couverture?.url}
                    alt={fam.media_couverture?.texte_alternatif || fam.nom}
                    className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#1A1A1A]/65 font-medium mb-2">
                      <span>{fam.pole}</span>
                      <span className="font-bold text-[#B01E23] tabular-nums">
                        {fam.sous_services_count} sous-services
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-extrabold text-[#1A1A1A] group-hover:text-[#B01E23] transition-colors">
                      <Link to={`/services/${fam.slug}`}>{fam.nom}</Link>
                    </h2>
                    <p className="mt-2.5 text-sm text-[#1A1A1A]/75 leading-relaxed">
                      {fam.resume}
                    </p>
                    <ul className="mt-4 pt-4 border-t border-black/8 space-y-1.5">
                      {(fam.sous_services ?? []).slice(0, 4).map((sub) => (
                        <li key={sub.id}>
                          <Link
                            to={`/services/${fam.slug}/${sub.slug}`}
                            className="text-xs font-medium text-[#1A1A1A]/80 hover:text-[#B01E23] flex items-center justify-between gap-2"
                          >
                            <span className="truncate">{sub.nom}</span>
                            <ArrowRight className="w-3 h-3 shrink-0 opacity-60" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-black/8 flex items-center justify-between gap-3">
                    <Link
                      to={`/services/${fam.slug}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors"
                    >
                      <span>Explorer les {fam.sous_services_count} fiches</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                    <Link
                      to={`/contact?famille=${fam.slug}`}
                      className="text-xs font-semibold text-[#1A1A1A]/75 hover:text-[#B01E23]"
                    >
                      Devis rapide
                    </Link>
                  </div>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Bandeau parallaxe avec vidéo d'atelier animée */}
      <ParallaxVideoBand config={servicesParallax} media={servicesParallaxMedia} compact />
    </div>
  );
}
