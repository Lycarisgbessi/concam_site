import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Sparkles, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { AmpouleWatermark, ResilientImage, TriangleSwarm } from '../components/ConcamMotifs';
import { RevealOnScroll } from '../components/MotionPrimitives';
import { HeroCarouselBackground, resolveSlidesFromIds, type HeroSlide } from '../components/HeroCarouselBackground';
import type { MediaAsset, PageRecord, VitrineExperienceConfig } from '../types';

const ABOUT_FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: 'about-1',
    url: '/src/assets/images/hero_concam_atelier_clean_1796349605526.jpg',
    alt: 'Studio et atelier de création graphique de l’Agence CONCAM à Conakry',
  },
  {
    id: 'about-2',
    url: '/src/assets/images/magazine_reussite_cover_1796348757234.jpg',
    alt: 'Magazine Réussite édité par l’Agence CONCAM depuis 2016',
  },
  {
    id: 'about-3',
    url: '/src/assets/images/salon_evenementiel_booth_1796348754790.jpg',
    alt: 'Dispositifs événementiels et stands réalisés par CONCAM',
  },
];

export function AboutPage({
  vitrine,
  vitrineMediaMap,
}: {
  vitrine?: VitrineExperienceConfig | null;
  vitrineMediaMap?: Record<string, MediaAsset>;
}) {
  const [page, setPage] = useState<PageRecord | null>(null);

  useEffect(() => {
    document.title = 'À propos — Agence CONCAM | Kaloum, Conakry';
    apiFetch<{ page: PageRecord }>('/api/pages/a-propos')
      .then((res) => setPage(res.page))
      .catch(() => {});
  }, []);

  const contenu = (page?.contenu ?? {}) as Record<string, unknown>;
  const mediaMap = (page?.mediaMap ?? {}) as Record<string, MediaAsset>;

  const frise = (contenu.frise_histoire as Array<{
    annee: string;
    titre: string;
    texte: string;
    image_id?: string;
  }>) ?? [
    {
      annee: '2010',
      titre: 'Création de l’Agence CONCAM à Kaloum',
      texte:
        'Fondation de CONCAM SARL (« Communication et Press ») à Manquepas, avec l’ambition d’offrir aux entreprises guinéennes un interlocuteur unique couvrant conseil, design et production.',
      image_id: '11111111-1111-4111-8111-111111111101',
    },
    {
      annee: 'Octobre 2016',
      titre: 'Lancement du magazine « Réussite »',
      texte:
        'Création du magazine Réussite en tant que journal de l’entreprenariat, affirmant la vocation éditoriale de l’agence pour promouvoir les talents et bâtisseurs économiques guinéens.',
      image_id: '11111111-1111-4111-8111-111111111106',
    },
    {
      annee: 'Mars 2025',
      titre: 'Présence remarquée au programme Ellever d’Ecobank',
      texte:
        'Participation distinguée au programme Ellever d’Ecobank dédié au leadership féminin et à la croissance des entreprises dirigées par des femmes en Guinée.',
      image_id: '11111111-1111-4111-8111-111111111104',
    },
  ];

  const motDg = (contenu.mot_dg as Record<string, string>) ?? {
    nom: 'Mme Camara Kadiatou Conté',
    fonction: 'Directrice Générale — Agence CONCAM SARL',
    citation:
      'Depuis 2010, notre conviction reste intacte : chaque organisation mérite une communication cohérente, soignée et fidèle à son ambition.',
    image_id: '11111111-1111-4111-8111-111111111106',
  };

  const metiers = (contenu.metiers_internes as Array<{ titre: string; description: string }>) ?? [
    {
      titre: 'Conception & Studio graphique',
      description: 'Direction artistique, identité visuelle, mise en page éditoriale et maquettage 3D avant fabrication.',
    },
    {
      titre: 'Impression numérique & Offset',
      description: 'Production haute définition petits et grands formats, façonnage, pelliculage et finitions prestige.',
    },
    {
      titre: 'Atelier de marquage',
      description: 'Sérigraphie, broderie textile, tampographie, sublimation et gravure laser sur tous supports.',
    },
    {
      titre: 'Événementiel & Signalétique',
      description: 'Fabrication d’enseignes, totems, stands modulaires et pose complète par nos équipes techniques.',
    },
  ];

  const vocation = (contenu.vocation_editoriale as Record<string, string>) ?? {
    titre: 'Promotion de l’excellence et du leadership guinéen',
    texte:
      'À travers le magazine « Réussite », l’Agence CONCAM donne la parole aux dirigeants, créateurs d’entreprises et innovateurs qui transforment la Guinée.',
    citation: '« Mettre en lumière l’excellence et le leadership des Guinéens, pour inspirer les générations présentes et futures. »',
  };

  const valeurs = (contenu.valeurs as Array<{ titre: string; description: string }>) ?? [
    {
      titre: 'Qualité premium',
      description: 'Des supports sélectionnés avec exigence, un contrôle colorimétrique rigoureux et des finitions durables.',
    },
    {
      titre: 'Personnalisation soignée',
      description: 'Chaque objet, imprimé ou enseigne est adapté sur mesure aux codes et usages précis de votre marque.',
    },
    {
      titre: 'Image de marque renforcée',
      description: 'Une cohérence visuelle irréprochable sur tous vos points de contact pour marquer durablement les esprits.',
    },
  ];

  const heroCarousel = vitrine?.hero_carousels?.['a-propos'];
  const combinedMediaMap = { ...(vitrineMediaMap ?? {}), ...mediaMap };
  const heroSlides = resolveSlidesFromIds(
    heroCarousel?.media_ids,
    combinedMediaMap,
    page?.media
      ? [{ id: page.media.id, url: page.media.url, alt: page.media.texte_alternatif, type: page.media.type }, ...ABOUT_FALLBACK_SLIDES]
      : ABOUT_FALLBACK_SLIDES,
  );
  const valeurIcons = [Award, Sparkles, ShieldCheck];

  return (
    <div>
      {/* Hero carrousel défilant + parallaxe (§5.2) */}
      <section className="relative min-h-[54vh] flex items-center justify-center overflow-hidden bg-[#1A1A1A] text-white">
        <HeroCarouselBackground
          slides={heroSlides}
          mode={heroCarousel?.mode ?? 'balayage'}
          intervalMs={heroCarousel?.interval_ms ?? 4400}
          parallaxOffset={45}
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <span className="inline-block px-3.5 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold uppercase tracking-wider mb-4">
            À propos · Depuis 2010
          </span>
          <h1
            className="font-display font-extrabold text-white tracking-tight"
            style={{ fontSize: 'clamp(2rem, 4.2vw, 3.5rem)' }}
          >
            {page?.hero_titre ?? 'Pour une communication bien orchestrée'}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-white/85 max-w-2xl mx-auto">
            {page?.hero_sous_titre ??
              'Plus de quinze années d’excellence créative, d’impression et d’édition de presse à Conakry.'}
          </p>
        </div>
      </section>

      {/* Premier temps : L'histoire en frise chronologique animée */}
      <section className="relative bg-white py-20 overflow-hidden">
        <AmpouleWatermark className="hidden lg:block absolute right-0 top-10 w-60 h-60" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
              01 · Notre parcours
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]">
              Quinze ans d’engagement au cœur de Kaloum
            </h2>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {frise.map((etape, idx) => {
              const imgUrl = etape.image_id ? mediaMap[etape.image_id]?.url : undefined;
              return (
                <RevealOnScroll
                  key={etape.annee}
                  delay={idx * 0.08}
                  className="rounded-xl border border-black/10 bg-[#F4F3F3] overflow-hidden flex flex-col"
                >
                  <div className="aspect-square bg-white overflow-hidden">
                    <ResilientImage
                      src={imgUrl ?? '/src/assets/images/hero_concam_atelier_clean_1796349605526.jpg'}
                      alt={etape.titre}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1">
                    <span className="inline-block px-3 py-1 rounded-md bg-[#B01E23] text-white text-xs font-bold tabular-nums">
                      {etape.annee}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-bold text-[#1A1A1A]">
                      {etape.titre}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#1A1A1A]/75 leading-relaxed">
                      {etape.texte}
                    </p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deuxième temps : L'organisation, mot de la DG & métiers internes */}
      <section className="bg-[#F4F3F3] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <RevealOnScroll className="lg:col-span-5 bg-white rounded-2xl border border-black/10 p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
                  02 · Direction & Équipe
                </span>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
                  Mot de la Directrice Générale
                </h2>
                <blockquote className="mt-5 text-base text-[#1A1A1A]/85 leading-relaxed italic">
                  « {motDg.citation} »
                </blockquote>
              </div>
              <div className="mt-8 pt-6 border-t border-black/10 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-[#F4F3F3] shrink-0 border border-black/10">
                  <ResilientImage
                    src={mediaMap[motDg.image_id]?.url ?? '/src/assets/images/magazine_reussite_cover_1796348757234.jpg'}
                    alt={motDg.nom}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-display font-bold text-base text-[#1A1A1A]">{motDg.nom}</p>
                  <p className="text-xs text-[#1A1A1A]/70">{motDg.fonction}</p>
                </div>
              </div>
            </RevealOnScroll>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {metiers.map((m, idx) => (
                <RevealOnScroll
                  key={m.titre}
                  delay={idx * 0.06}
                  className="bg-white rounded-xl border border-black/10 p-6 flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono-tabular text-xs font-bold text-[#B01E23]">
                      0{idx + 1}.
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#1A1A1A]">
                      {m.titre}
                    </h3>
                    <p className="mt-2 text-sm text-[#1A1A1A]/75 leading-relaxed">
                      {m.description}
                    </p>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Troisième temps : Vocation éditoriale — Magazine Réussite */}
      <section id="magazine" className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#1A1A1A] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center relative">
              <TriangleSwarm className="absolute right-0 bottom-0 w-44 h-36 opacity-20" />
              <div className="relative z-10">
                <span className="inline-block px-3.5 py-1 rounded-sm bg-[#B01E23] text-white text-xs font-bold uppercase tracking-wider mb-4">
                  03 · Vocation éditoriale
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                  {vocation.titre}
                </h2>
                <p className="mt-4 text-base text-white/80 leading-relaxed">{vocation.texte}</p>
                <p className="mt-5 text-lg font-display font-semibold text-white/95">
                  {vocation.citation}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/services/presse-et-medias"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#B01E23] hover:bg-[#7A1A1E] text-white rounded-md transition-colors"
                  >
                    <span>Découvrir la famille Presse et médias</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                  <Link
                    to="/contact?famille=presse-et-medias"
                    className="inline-flex items-center px-6 py-3 text-sm font-semibold border border-white/30 hover:bg-white/10 text-white rounded-md transition-colors"
                  >
                    Contacter la rédaction
                  </Link>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 bg-[#F4F3F3] p-8 flex items-center justify-center">
              <div className="w-full max-w-xs aspect-[3/4] rounded-xl overflow-hidden shadow-2xl border border-black/10">
                <ResilientImage
                  src="/src/assets/images/magazine_reussite_cover_1796348757234.jpg"
                  alt="Magazine Réussite — Édition CONCAM"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trois cartes finales : Nos valeurs officielles (§5.2) */}
      <section className="bg-[#F4F3F3] py-20 border-t border-black/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl font-extrabold text-[#1A1A1A]">
              Nos engagements sur chaque projet
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {valeurs.map((v, idx) => {
              const Icon = valeurIcons[idx % valeurIcons.length];
              return (
                <RevealOnScroll
                  key={v.titre}
                  delay={idx * 0.06}
                  className="bg-white rounded-xl border border-black/8 p-8"
                >
                  <div className="w-11 h-11 rounded-lg bg-[#B01E23]/10 text-[#B01E23] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#1A1A1A]">{v.titre}</h3>
                  <p className="mt-2.5 text-sm text-[#1A1A1A]/75 leading-relaxed">
                    {v.description}
                  </p>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
