import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronRight,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { DotGridTexture, ResilientImage } from '../components/ConcamMotifs';
import {
  HeroCarouselBackground,
  resolveSlidesFromIds,
  type HeroSlide,
} from '../components/HeroCarouselBackground';
import type {
  ContactParameters,
  FamilleService,
  MediaAsset,
  SousServiceItem,
  VitrineExperienceConfig,
} from '../types';

export function SubServiceDetailPage({
  contact,
  vitrine,
  vitrineMediaMap,
}: {
  contact: ContactParameters | null;
  vitrine?: VitrineExperienceConfig | null;
  vitrineMediaMap?: Record<string, MediaAsset>;
}) {
  const { familleSlug, sousServiceSlug } = useParams<{
    familleSlug: string;
    sousServiceSlug: string;
  }>();
  const [family, setFamily] = useState<FamilleService | null>(null);
  const [sub, setSub] = useState<SousServiceItem | null>(null);
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!familleSlug || !sousServiceSlug) return;
    setLoading(true);
    setNotFound(false);
    setSelectedImgIdx(0);
    apiFetch<{ family: FamilleService; sous_service: SousServiceItem }>(
      `/api/services/${familleSlug}/${sousServiceSlug}`,
    )
      .then((res) => {
        setFamily(res.family);
        setSub(res.sous_service);
        document.title = `${res.sous_service.nom} — ${res.family.nom} | Agence CONCAM`;
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [familleSlug, sousServiceSlug]);

  const subHeroSlides = useMemo(() => {
    const slides: HeroSlide[] = [];
    const seen = new Set<string>();
    const add = (id: string, url?: string, alt?: string, type: 'image' | 'video' = 'image') => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      slides.push({ id, url, alt: alt || sub?.nom || 'Solution CONCAM', type });
    };

    for (const img of sub?.images ?? []) {
      add(img.id, img.url, img.texte_alternatif || sub?.nom, img.type);
    }
    if (family?.media_couverture?.url) {
      add(
        family.media_couverture.id,
        family.media_couverture.url,
        family.media_couverture.texte_alternatif || family.nom,
        family.media_couverture.type,
      );
    }
    const vitrineSlides = resolveSlidesFromIds(
      vitrine?.hero_carousels?.['services']?.media_ids,
      vitrineMediaMap,
      [],
    );
    for (const vs of vitrineSlides) {
      add(vs.id, vs.url, vs.alt, vs.type);
      if (slides.length >= 6) break;
    }
    return slides;
  }, [sub, family, vitrine, vitrineMediaMap]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="h-8 w-80 bg-[#F4F3F3] rounded animate-pulse mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 h-96 bg-[#F4F3F3] rounded-2xl animate-pulse" />
          <div className="lg:col-span-5 h-96 bg-[#F4F3F3] rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (notFound || !family || !sub) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-extrabold text-[#1A1A1A]">
          Fiche de service introuvable
        </h1>
        <Link
          to="/services"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B01E23] rounded-md"
        >
          Parcourir toutes nos solutions
        </Link>
      </div>
    );
  }

  const images =
    sub.images.length > 0
      ? sub.images
      : [
          {
            id: 'fallback',
            type: 'image' as const,
            url: '/src/assets/images/pole_marquage_impression_1796348756355.jpg',
            nom_fichier: sub.nom,
            texte_alternatif: sub.nom,
          },
        ];

  const mainImage = images[selectedImgIdx] ?? images[0];
  const primaryPhone = contact?.telephones?.[0] ?? '+224 622 85 70 35';
  const whatsappClean = (contact?.whatsapp_numero ?? '+224622857035').replace(/[^0-9]/g, '');
  const heroCarousel = vitrine?.hero_carousels?.['services'];

  return (
    <div className="bg-white">
      {/* Header carrousel accentué en balayage sur chaque sous-page service */}
      <section className="relative min-h-[28vh] lg:min-h-[32vh] flex items-center bg-[#1A1A1A] text-white overflow-hidden">
        <HeroCarouselBackground
          slides={subHeroSlides}
          mode={heroCarousel?.mode ?? 'balayage'}
          intervalMs={heroCarousel?.interval_ms ?? 3400}
          parallaxOffset={30}
          emphasized
          scrimClassName="bg-gradient-to-r from-black/88 via-black/72 to-black/55"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 w-full">
          <nav
            aria-label="Fil d'Ariane"
            className="flex flex-wrap items-center gap-2 text-xs text-white/75 mb-4"
          >
            <Link to="/" className="hover:text-white">
              Accueil
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/services" className="hover:text-white">
              Services
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/services/${family.slug}`} className="hover:text-white">
              {family.nom}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-semibold">{sub.nom}</span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-block px-3 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold uppercase tracking-wider mb-3">
              {family.pole} · {family.nom}
            </span>
            <h1
              className="font-display font-extrabold text-white tracking-tight"
              style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.85rem)' }}
            >
              {sub.nom}
            </h1>
          </div>
        </div>
      </section>

      {/* Corps de la fiche (Pattern moo.com PDP) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Colonne gauche : Galerie photos + Description + Options */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#F4F3F3] border border-black/10">
                <DotGridTexture className="absolute inset-0 opacity-50" />
                <ResilientImage
                  src={mainImage.url}
                  alt={mainImage.texte_alternatif || sub.nom}
                  loading="eager"
                  className="relative z-10 w-full h-full object-cover"
                />
              </div>
              {images.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {images.map((img, idx) => (
                    <button
                      key={`${img.id}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImgIdx(idx)}
                      aria-label={`Afficher la vue ${idx + 1} de ${sub.nom}`}
                      className={`w-24 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors cursor-pointer ${
                        idx === selectedImgIdx ? 'border-[#B01E23]' : 'border-black/10 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <ResilientImage
                        src={img.url}
                        alt={img.texte_alternatif || sub.nom}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2">
              <h2 className="font-display text-xl font-bold text-[#1A1A1A]">
                Présentation de la solution
              </h2>
              <p className="mt-3 text-base text-[#1A1A1A]/85 leading-relaxed">
                {sub.description}
              </p>
            </div>

            {sub.options.length > 0 && (
              <div className="pt-4 border-t border-black/10">
                <h2 className="font-display text-xl font-bold text-[#1A1A1A] mb-4">
                  Options et déclinaisons disponibles
                </h2>
                <div className="space-y-4">
                  {sub.options.map((opt) => (
                    <div
                      key={opt.label}
                      className="rounded-xl bg-[#F4F3F3] border border-black/8 p-4 sm:p-5"
                    >
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
                        {opt.label}
                      </h3>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {opt.valeurs.map((val) => (
                          <span
                            key={val}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-black/10 text-xs font-semibold text-[#1A1A1A]"
                          >
                            <Check className="w-3.5 h-3.5 text-[#B01E23]" strokeWidth={2} />
                            <span>{val}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sub.usages.length > 0 && (
              <div className="pt-4 border-t border-black/10">
                <h2 className="font-display text-lg font-bold text-[#1A1A1A] mb-3">
                  Usages recommandés
                </h2>
                <div className="flex flex-wrap gap-2">
                  {sub.usages.map((u) => (
                    <span
                      key={u}
                      className="px-3.5 py-1.5 rounded-md bg-[#1A1A1A] text-white text-xs font-semibold"
                    >
                      {u}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Colonne droite : Bloc d'action fixe (sticky) */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-black/12 bg-[#F4F3F3] p-7 sm:p-8">
              <div className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
                {family.pole} · {family.nom}
              </div>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] tracking-tight">
                {sub.nom}
              </h2>
              <p className="mt-3 text-sm text-[#1A1A1A]/75 leading-relaxed">
                Fabrication sur mesure dans nos ateliers de Kaloum, Conakry. Devis personnalisé sans engagement selon quantités et finitions souhaitées.
              </p>

              <div className="mt-7 space-y-3">
                <Link
                  to={`/contact?famille=${family.slug}&service=${encodeURIComponent(sub.nom)}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 text-sm sm:text-base font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md shadow-md transition-colors"
                >
                  <span>Demander un devis pour ce service</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>

                <a
                  href={`tel:${primaryPhone.replace(/\s+/g, '')}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#1A1A1A] bg-white hover:bg-black/5 border border-black/15 rounded-md transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#B01E23]" strokeWidth={1.5} />
                  <span>Appeler : {primaryPhone}</span>
                </a>

                <a
                  href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                    `Bonjour l'Agence CONCAM, je souhaite un devis pour : ${sub.nom} (${family.nom}).`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#1A1A1A] bg-white hover:bg-black/5 border border-black/15 rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#B01E23]" strokeWidth={1.5} />
                  <span>Discuter sur WhatsApp</span>
                </a>
              </div>

              <div className="mt-6 pt-5 border-t border-black/10 text-xs text-[#1A1A1A]/70 space-y-1.5">
                <p>✓ Conseil graphique et mise en page par notre studio</p>
                <p>✓ Échantillons et bon à tirer (BAT) avant production</p>
                <p>✓ Livraison à Conakry et expédition en régions</p>
              </div>
            </div>
          </aside>
        </div>

        {/* Services associés */}
        {sub.associes && sub.associes.length > 0 && (
          <div className="mt-20 pt-12 border-t border-black/10">
            <h2 className="font-display text-2xl font-extrabold text-[#1A1A1A] mb-6">
              Services associés dans « {family.nom} »
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {sub.associes.map((peer) => (
                <Link
                  key={peer.id}
                  to={`/services/${family.slug}/${peer.slug}`}
                  className="group rounded-xl border border-black/10 bg-[#F4F3F3] overflow-hidden hover:border-[#B01E23] transition-colors flex flex-col"
                >
                  <div className="aspect-[4/3] bg-white overflow-hidden">
                    <ResilientImage
                      src={peer.image?.url || mainImage.url}
                      alt={peer.nom}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#1A1A1A] group-hover:text-[#B01E23]">
                      {peer.nom}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#B01E23] shrink-0" strokeWidth={1.5} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
