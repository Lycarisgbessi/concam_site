import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Phone,
  MapPin,
  Mail,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import {
  AmpouleWatermark,
  DotGridTexture,
  ResilientImage,
  TriangleSwarm,
} from '../components/ConcamMotifs';
import {
  AnimatedCounter,
  RevealOnScroll,
  useMotionAllowed,
} from '../components/MotionPrimitives';
import {
  HeroCarouselBackground,
  resolveSlidesFromIds,
  type HeroSlide,
} from '../components/HeroCarouselBackground';
import { ParallaxVideoBand } from '../components/ParallaxVideoBand';
import { PortraitVideoFlankDock } from '../components/PortraitVideoFlankDock';
import type {
  ContactParameters,
  FamilleService,
  GalleryItem,
  MediaAsset,
  PageRecord,
  ParallaxVideoSectionConfig,
  PortraitFlankSlotConfig,
  VitrineExperienceConfig,
} from '../types';

const HOME_FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: 'home-1',
    url: '/src/assets/images/hero_concam_atelier_clean_1796349605526.jpg',
    alt: 'Atelier de création et production de l’Agence CONCAM à Kaloum, Conakry',
    type: 'image',
  },
  {
    id: 'home-2',
    url: '/src/assets/images/salon_evenementiel_booth_1796348754790.jpg',
    alt: 'Stands modulaires et dispositifs événementiels conçus par CONCAM',
    type: 'image',
  },
  {
    id: 'home-3',
    url: '/src/assets/images/signaletique_enseigne_1796348756503.jpg',
    alt: 'Signalétique 3D, totems et enseignes lumineuses à Conakry',
    type: 'image',
  },
  {
    id: 'home-4',
    url: '/src/assets/images/pole_marquage_impression_1796348756355.jpg',
    alt: 'Objets publicitaires et marquage textile personnalisés CONCAM',
    type: 'image',
  },
  {
    id: 'home-5',
    url: '/src/assets/images/pole_creation_design_1796348754325.jpg',
    alt: 'Papeterie d’entreprise et impression numérique haute précision',
    type: 'image',
  },
];

const DEFAULT_HOME_PARALLAX: ParallaxVideoSectionConfig = {
  id: 'px-accueil-atelier',
  actif: true,
  placement: 'accueil_milieu',
  sur_titre: 'Immersion Studio & Ateliers · Kaloum',
  titre: 'De la conception graphique à l’impression grand format',
  sous_titre:
    'Découvrez nos chaînes de production en mouvement : stands modulaires, enseignes LED 3D, marquage textile et éditions prestige.',
  cta_label: 'Explorer le catalogue complet',
  cta_href: '/services',
  media_id: '11111111-1111-4111-8111-111111111201',
};

const DEFAULT_SERVICES_DOCK: PortraitFlankSlotConfig = {
  id: 'dock-accueil-services',
  actif: true,
  placement: 'accueil_services',
  badge: 'Motion Design · CONCAM',
  auto_retract: true,
  loop_playlist: false,
  videos: [
    {
      id: 'pv-1',
      media_id: '11111111-1111-4111-8111-111111111202',
      titre: 'Studio & Signalétique 3D',
      sous_titre: 'Enseignes lumineuses et identité architecturale',
    },
    {
      id: 'pv-2',
      media_id: '11111111-1111-4111-8111-111111111203',
      titre: 'Marquage & Magazine Réussite',
      sous_titre: 'Objets publicitaires, textiles brodés et presse',
    },
  ],
};

const DEFAULT_POLES_DOCK: PortraitFlankSlotConfig = {
  id: 'dock-accueil-poles',
  actif: true,
  placement: 'accueil_poles',
  badge: 'Aperçu Vertical · Ateliers',
  auto_retract: true,
  loop_playlist: false,
  videos: [
    {
      id: 'pv-3',
      media_id: '11111111-1111-4111-8111-111111111203',
      titre: 'Savoir-faire Marquage',
      sous_titre: 'Production série & finitions premium',
    },
    {
      id: 'pv-4',
      media_id: '11111111-1111-4111-8111-111111111202',
      titre: 'Création & Pose sur site',
      sous_titre: 'Accompagnement complet à Conakry',
    },
  ],
};

export function HomePage({
  families,
  contact,
  vitrine,
  vitrineMediaMap,
}: {
  families: FamilleService[];
  contact: ContactParameters | null;
  vitrine?: VitrineExperienceConfig | null;
  vitrineMediaMap?: Record<string, MediaAsset>;
}) {
  const [page, setPage] = useState<PageRecord | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    document.title = 'Agence CONCAM — Pour une communication bien orchestrée | Conakry';
    apiFetch<{ page: PageRecord }>('/api/pages/accueil')
      .then((res) => setPage(res.page))
      .catch(() => {});
    apiFetch<{ items: GalleryItem[] }>('/api/galerie')
      .then((res) => setGalleryItems(res.items.slice(0, 8)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!motionAllowed || carouselPaused || galleryItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % galleryItems.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [motionAllowed, carouselPaused, galleryItems.length]);

  const contenu = (page?.contenu ?? {}) as Record<string, unknown>;
  const mediaMap = (page?.mediaMap ?? {}) as Record<string, MediaAsset>;
  const combinedMediaMap: Record<string, MediaAsset> = {
    ...(vitrineMediaMap ?? {}),
    ...mediaMap,
  };

  const chiffres = (contenu.chiffres_cles as Array<{
    valeur: number;
    prefixe?: string;
    suffixe?: string;
    label: string;
  }>) ?? [
    { valeur: 2010, prefixe: '', suffixe: '', label: 'Année de création à Kaloum' },
    { valeur: 7, prefixe: '', suffixe: '', label: 'Familles de services' },
    { valeur: 68, prefixe: '', suffixe: '', label: 'Solutions sur mesure' },
    { valeur: 2016, prefixe: 'Édition ', suffixe: '', label: 'Lancement du magazine Réussite' },
  ];

  const deuxPoles = (contenu.deux_poles as Record<string, string>) ?? {
    titre: 'Deux pôles d’expertise complémentaires',
    sous_titre:
      'De la création graphique à la production industrielle, toute la chaîne de valeur sous un même toit.',
    creation_titre: 'Création et Design',
    creation_texte:
      'Conseil stratégique, identité visuelle, décoration numérique, signalétique architecturale et édition de presse à travers le magazine Réussite.',
    creation_image_id: '11111111-1111-4111-8111-111111111102',
    marquage_titre: 'Marquage et Impression',
    marquage_texte:
      'Impression numérique et offset haute fidélité, marquage d’objets publicitaires, textiles brodés, présentoirs et dispositifs événementiels clé en main.',
    marquage_image_id: '11111111-1111-4111-8111-111111111103',
  };

  const magazine = (contenu.magazine_reussite as Record<string, string>) ?? {
    badge: 'Presse & Édition',
    titre: 'Magazine Réussite',
    sous_titre: 'Le journal de l’entreprenariat, de l’excellence et du leadership des Guinéens.',
    texte:
      'Fondé en octobre 2016 par l’Agence CONCAM, le magazine Réussite met en lumière les parcours inspirants, les entrepreneurs bâtisseurs et les initiatives économiques qui font rayonner la Guinée.',
    cta: 'Découvrir notre histoire éditoriale',
    image_id: '11111111-1111-4111-8111-111111111106',
  };

  const partenaires = (contenu.confiance_partenaires as string[]) ?? [
    'Ecobank Guinée — Programme Ellever',
    'Institutions publiques & Ministères',
    'Entreprises minières & industrielles',
    'Banques & Assurances de Kaloum',
    'Organisations internationales & ONG',
    'PME & Entrepreneurs de Guinée',
  ];

  const contactFinal = (contenu.contact_final as Record<string, string>) ?? {
    titre: 'Un projet de communication à orchestrer ?',
    sous_titre:
      'Notre équipe de Kaloum étudie votre cahier des charges et vous transmet un devis détaillé sous 24 heures ouvrées.',
    cta: 'Demander un devis',
  };

  const heroCarousel = vitrine?.hero_carousels?.['accueil'];
  const baseHeroFallback: HeroSlide[] = page?.media
    ? [
        {
          id: page.media.id,
          url: page.media.url,
          alt: page.media.texte_alternatif,
          type: page.media.type,
        },
        ...HOME_FALLBACK_SLIDES.filter((s) => s.url !== page.media?.url),
      ]
    : HOME_FALLBACK_SLIDES;

  const heroSlides = resolveSlidesFromIds(
    heroCarousel?.media_ids,
    combinedMediaMap,
    baseHeroFallback,
  );

  const accueilParallax =
    vitrine?.parallax_videos?.find((p) => p.placement === 'accueil_milieu') ??
    DEFAULT_HOME_PARALLAX;
  const accueilParallaxMedia = accueilParallax.media_id
    ? combinedMediaMap[accueilParallax.media_id] ?? null
    : null;

  const servicesDock =
    vitrine?.portrait_docks?.find((d) => d.placement === 'accueil_services') ??
    DEFAULT_SERVICES_DOCK;
  const polesDock =
    vitrine?.portrait_docks?.find((d) => d.placement === 'accueil_poles') ??
    DEFAULT_POLES_DOCK;

  const creationImg =
    combinedMediaMap[deuxPoles.creation_image_id]?.url ??
    '/src/assets/images/pole_creation_design_1796348754325.jpg';
  const marquageImg =
    combinedMediaMap[deuxPoles.marquage_image_id]?.url ??
    '/src/assets/images/pole_marquage_impression_1796348756355.jpg';
  const magazineImg =
    combinedMediaMap[magazine.image_id]?.url ??
    '/src/assets/images/magazine_reussite_cover_1796348757234.jpg';

  const activeSlide = galleryItems[carouselIdx];

  return (
    <div>
      {/* S1. HERO PLEINE PAGE AVEC CARROUSEL DÉFILANT EN ARRIÈRE-PLAN */}
      <section className="relative min-h-[72vh] lg:min-h-[82vh] flex items-center justify-center overflow-hidden bg-[#1A1A1A] text-white">
        <HeroCarouselBackground
          slides={heroSlides}
          mode={heroCarousel?.mode ?? 'balayage'}
          intervalMs={heroCarousel?.interval_ms ?? 4800}
          parallaxOffset={48}
          emphasized
          scrimClassName="bg-gradient-to-b from-black/72 via-black/56 to-black/82"
        />

        {/* Courbe géométrique rouge discrète en coin supérieur */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute -right-28 -top-28 w-[420px] h-[420px] rounded-full bg-[#B01E23]/75 mix-blend-multiply pointer-events-none"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-sm bg-white text-[#1A1A1A] text-xs font-bold tracking-wide shadow-md mb-6">
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="12,2 2,21 22,21" fill="#B01E23" />
            </svg>
            <span>
              {(contenu.hero_sur_titre as string) ??
                'Agence de Communication & Press · Kaloum, Conakry · Depuis 2010'}
            </span>
          </div>

          <h1
            className="font-display font-extrabold tracking-tight text-white leading-[1.06]"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 4.25rem)' }}
          >
            {page?.hero_titre ?? 'CONCAM'}
          </h1>

          <p
            className="mt-4 font-display font-medium text-white/90 max-w-3xl mx-auto leading-snug"
            style={{ fontSize: 'clamp(1.15rem, 2.2vw, 1.75rem)' }}
          >
            {page?.hero_sous_titre ?? 'Pour une communication bien orchestrée'}
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/contact?intent=devis"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md shadow-lg transition-colors whitespace-nowrap"
            >
              <span>{(contenu.hero_cta_devis as string) ?? 'Demander un devis'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
            <Link
              to="/services"
              className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/35 rounded-md transition-colors whitespace-nowrap"
            >
              {(contenu.hero_cta_services as string) ?? 'Découvrir nos services'}
            </Link>
          </div>
        </div>
      </section>

      {/* S2. CHIFFRES CLÉS SUR CARTE BLANCHE */}
      <section aria-label="Chiffres clés de l'Agence CONCAM" className="relative bg-white border-b border-black/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {chiffres.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#F4F3F3] border border-black/6 p-6 text-center"
              >
                <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#B01E23] tabular-nums">
                  <AnimatedCounter
                    target={item.valeur}
                    prefix={item.prefixe ?? ''}
                    suffix={item.suffixe ?? ''}
                  />
                </div>
                <p className="mt-2 text-xs sm:text-sm font-medium text-[#1A1A1A]/80">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* S3. GRILLE DES 7 FAMILLES + VITRINE VIDÉO PORTRAIT SUR LE FLANC DROIT */}
      <section className="relative bg-[#F4F3F3] py-20 overflow-x-clip">
        <AmpouleWatermark className="hidden md:block absolute -left-12 top-10 w-64 h-64 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="inline-block px-3 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold tracking-wider uppercase mb-3">
                Nos Services
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
                Sept familles pour couvrir toute votre communication
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#B01E23] hover:text-[#7A1A1E] whitespace-nowrap shrink-0"
            >
              <span>Explorer les 68 fiches détaillées</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </RevealOnScroll>

          <PortraitVideoFlankDock
            dock={servicesDock}
            mediaMap={combinedMediaMap}
            sectionLabel="Nos Services"
          >
            {(compressed) => (
              <div
                data-compressed={compressed ? 'true' : 'false'}
                className={`grid transition-all duration-500 ${
                  compressed
                    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                }`}
              >
                {families.map((fam, idx) => (
                  <RevealOnScroll key={fam.id} delay={idx * 0.04}>
                    <article className="group h-full flex flex-col bg-white rounded-xl border border-black/8 overflow-hidden hover:border-[#B01E23]/40 transition-colors">
                      <Link
                        to={`/services/${fam.slug}`}
                        className="block relative aspect-[4/3] overflow-hidden bg-[#F4F3F3]"
                      >
                        <DotGridTexture className="absolute inset-0 opacity-50" />
                        <ResilientImage
                          src={fam.media_couverture?.url}
                          alt={fam.media_couverture?.texte_alternatif || fam.nom}
                          className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </Link>
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-xs text-[#1A1A1A]/60 font-medium mb-1.5">
                            {fam.pole} · <span className="tabular-nums">{fam.sous_services_count}</span> solutions
                          </div>
                          <h3 className="font-display text-lg font-bold text-[#1A1A1A] group-hover:text-[#B01E23] transition-colors">
                            <Link to={`/services/${fam.slug}`}>{fam.nom}</Link>
                          </h3>
                          <p className="mt-2 text-sm text-[#1A1A1A]/75 line-clamp-2">{fam.resume}</p>
                          <ul className="mt-3 pt-3 border-t border-black/8 space-y-1">
                            {(fam.exemples ?? []).slice(0, 3).map((ex) => (
                              <li key={ex.id}>
                                <Link
                                  to={`/services/${fam.slug}/${ex.slug}`}
                                  className="text-xs text-[#1A1A1A]/80 hover:text-[#B01E23] flex items-center gap-1.5"
                                >
                                  <span
                                    className="w-1 h-1 rounded-full bg-[#B01E23] shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">{ex.nom}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <Link
                          to={`/services/${fam.slug}`}
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#B01E23] hover:text-[#7A1A1E]"
                        >
                          <span>Découvrir la famille</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </Link>
                      </div>
                    </article>
                  </RevealOnScroll>
                ))}
              </div>
            )}
          </PortraitVideoFlankDock>
        </div>
      </section>

      {/* S4. DEUX PÔLES + VITRINE VIDÉO PORTRAIT SUR LE FLANC DROIT */}
      <section className="bg-white py-20 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
              {deuxPoles.titre}
            </h2>
            <p className="mt-3 text-base text-[#1A1A1A]/75">{deuxPoles.sous_titre}</p>
          </RevealOnScroll>

          <PortraitVideoFlankDock
            dock={polesDock}
            mediaMap={combinedMediaMap}
            sectionLabel="Deux pôles d’expertise"
          >
            {(compressed) => (
              <div
                data-compressed={compressed ? 'true' : 'false'}
                className={`grid items-stretch transition-all duration-500 ${
                  compressed ? 'grid-cols-1 md:grid-cols-2 gap-5' : 'grid-cols-1 lg:grid-cols-2 gap-8'
                }`}
              >
                {/* Pôle 1 : Création et Design */}
                <RevealOnScroll className="flex flex-col rounded-2xl border border-black/10 bg-[#F4F3F3] overflow-hidden">
                  <div className="aspect-[16/10] overflow-hidden bg-white">
                    <ResilientImage
                      src={creationImg}
                      alt={deuxPoles.creation_titre}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className={compressed ? 'p-6 flex-1 flex flex-col justify-between' : 'p-8 flex-1 flex flex-col justify-between'}>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
                        Pôle 01
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-bold text-[#1A1A1A]">
                        {deuxPoles.creation_titre}
                      </h3>
                      <p className="mt-3 text-sm sm:text-base text-[#1A1A1A]/80 leading-relaxed">
                        {deuxPoles.creation_texte}
                      </p>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        to="/services?pole=creation"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1A1A1A] hover:bg-[#B01E23] rounded-md transition-colors"
                      >
                        <span>Voir les services Création</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                      </Link>
                      <Link
                        to="/contact?intent=devis"
                        className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-[#1A1A1A] bg-white hover:bg-black/5 border border-black/15 rounded-md transition-colors"
                      >
                        Nous contacter
                      </Link>
                    </div>
                  </div>
                </RevealOnScroll>

                {/* Pôle 2 : Marquage et Impression */}
                <RevealOnScroll
                  delay={0.08}
                  className="flex flex-col rounded-2xl border border-[#B01E23]/25 bg-white overflow-hidden"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#F4F3F3]">
                    <ResilientImage
                      src={marquageImg}
                      alt={deuxPoles.marquage_titre}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className={compressed ? 'p-6 flex-1 flex flex-col justify-between' : 'p-8 flex-1 flex flex-col justify-between'}>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
                        Pôle 02
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-bold text-[#1A1A1A]">
                        {deuxPoles.marquage_titre}
                      </h3>
                      <p className="mt-3 text-sm sm:text-base text-[#1A1A1A]/80 leading-relaxed">
                        {deuxPoles.marquage_texte}
                      </p>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        to="/services?pole=marquage"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors"
                      >
                        <span>Voir les services Marquage</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                      </Link>
                      <Link
                        to="/contact?intent=devis"
                        className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md transition-colors"
                      >
                        Demander un devis
                      </Link>
                    </div>
                  </div>
                </RevealOnScroll>
              </div>
            )}
          </PortraitVideoFlankDock>
        </div>
      </section>

      {/* SECTION PARALLAXE AVEC VIDÉO ANIMÉE EN ARRIÈRE-PLAN */}
      <ParallaxVideoBand config={accueilParallax} media={accueilParallaxMedia} />

      {/* S5. CARROUSEL DE RÉALISATIONS */}
      {galleryItems.length > 0 && (
        <section className="bg-[#F4F3F3] py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="inline-block px-3 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold tracking-wider uppercase mb-3">
                  Réalisations
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
                  Exemples de productions livrées
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIdx((prev) => (prev - 1 + galleryItems.length) % galleryItems.length)
                  }
                  aria-label="Réalisation précédente"
                  className="w-11 h-11 rounded-md bg-white border border-black/10 hover:border-[#B01E23] inline-flex items-center justify-center text-[#1A1A1A] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => setCarouselIdx((prev) => (prev + 1) % galleryItems.length)}
                  aria-label="Réalisation suivante"
                  className="w-11 h-11 rounded-md bg-white border border-black/10 hover:border-[#B01E23] inline-flex items-center justify-center text-[#1A1A1A] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {activeSlide && (
              <div
                onMouseEnter={() => setCarouselPaused(true)}
                onMouseLeave={() => setCarouselPaused(false)}
                className="relative rounded-2xl overflow-hidden bg-white border border-black/10 grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[420px] bg-[#1A1A1A] overflow-hidden">
                  <ResilientImage
                    src={activeSlide.media.url}
                    alt={activeSlide.media.texte_alternatif || activeSlide.titre}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-5 p-8 lg:p-10 flex flex-col justify-between bg-white">
                  <div>
                    <div className="text-xs font-semibold text-[#B01E23] uppercase tracking-wider">
                      {activeSlide.famille?.nom ?? 'Réalisation CONCAM'} ·{' '}
                      <span className="tabular-nums">
                        {carouselIdx + 1}/{galleryItems.length}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold text-[#1A1A1A]">
                      {activeSlide.titre}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-[#1A1A1A]/75 leading-relaxed">
                      {activeSlide.legende}
                    </p>
                  </div>

                  <div className="mt-8 space-y-4">
                    <div className="flex items-center gap-2">
                      {galleryItems.map((it, idx) => (
                        <button
                          key={it.id}
                          type="button"
                          onClick={() => setCarouselIdx(idx)}
                          aria-label={`Afficher la réalisation ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === carouselIdx ? 'w-8 bg-[#B01E23]' : 'w-2 bg-black/20'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <Link
                        to="/galerie"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors"
                      >
                        <span>Voir toute la galerie</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                      </Link>
                      <Link
                        to={`/contact?famille=${activeSlide.famille?.slug ?? ''}&sujet=${encodeURIComponent(
                          `Demande similaire : ${activeSlide.titre}`,
                        )}`}
                        className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md transition-colors"
                      >
                        Demander un devis similaire
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* S6. BANDEAU ÉDITORIAL : MAGAZINE RÉUSSITE */}
      <section className="relative bg-white py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl overflow-hidden border border-black/10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 bg-[#B01E23] text-white p-8 sm:p-12 flex flex-col justify-center relative overflow-hidden">
              <TriangleSwarm className="absolute -right-8 -bottom-8 w-52 h-44 opacity-30" />
              <div className="relative z-10">
                <span className="inline-block px-3 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold uppercase tracking-wider mb-5">
                  {magazine.badge}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  {magazine.titre}
                </h2>
                <p className="mt-3 text-base sm:text-lg font-semibold text-white/95">
                  {magazine.sous_titre}
                </p>
                <p className="mt-4 text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                  {magazine.texte}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/a-propos#magazine"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-white text-[#B01E23] hover:bg-[#F4F3F3] rounded-md transition-colors"
                  >
                    <span>{magazine.cta}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                  <Link
                    to="/services/presse-et-medias"
                    className="inline-flex items-center px-6 py-3 text-sm font-semibold text-white border border-white/40 hover:bg-white/10 rounded-md transition-colors"
                  >
                    Insérer une publicité
                  </Link>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 bg-[#F4F3F3] min-h-[340px] flex items-center justify-center p-6 sm:p-10">
              <div className="w-full max-w-xs aspect-[3/4] rounded-xl overflow-hidden shadow-xl border border-black/10 bg-white">
                <ResilientImage
                  src={magazineImg}
                  alt="Couverture du Magazine Réussite édité par l'Agence CONCAM"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* S7. CONFIANCE — BANDE DÉFILANTE DISCRÈTE */}
      <section aria-label="Secteurs et partenaires de confiance" className="bg-[#F4F3F3] border-y border-black/8 py-8 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60 text-center">
            Ils nous font confiance à Conakry et en Guinée
          </p>
        </div>
        <div className="relative flex overflow-hidden">
          <div className={`flex gap-10 whitespace-nowrap ${motionAllowed ? 'animate-concam-marquee' : 'flex-wrap justify-center px-4'}`}>
            {[...partenaires, ...(motionAllowed ? partenaires : [])].map((label, idx) => (
              <span
                key={idx}
                className="font-display text-sm sm:text-base font-bold text-[#1A1A1A]/75 px-4 py-1"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* S8. CONTACT FINAL */}
      <section className="relative bg-white py-20 overflow-hidden">
        <DotGridTexture className="absolute inset-0 opacity-50" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#B01E23] text-white p-8 sm:p-12 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {contactFinal.titre}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-white/90 leading-relaxed">
                  {contactFinal.sous_titre}
                </p>
                <div className="mt-6 space-y-2 text-xs sm:text-sm text-white/85">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{contact?.adresse ?? 'Manquepas, à 50 m de la Pharmacie Manquepas, Kaloum, Conakry'}</span>
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Phone className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{(contact?.telephones ?? ['+224 622 85 70 35', '+224 620 42 87 29']).join(' · ')}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{(contact?.courriels ?? ['agenceconcam@gmail.com']).join(' · ')}</span>
                  </p>
                </div>
              </div>
              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
                <Link
                  to="/contact?intent=devis"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 text-base font-bold bg-white text-[#B01E23] hover:bg-[#F4F3F3] rounded-md shadow-md transition-colors whitespace-nowrap"
                >
                  <span>{contactFinal.cta}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center px-7 py-3.5 text-sm font-semibold text-white border border-white/40 hover:bg-white/10 rounded-md transition-colors whitespace-nowrap"
                >
                  Nous contacter
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
