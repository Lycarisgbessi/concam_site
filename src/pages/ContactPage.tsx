import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Paperclip,
  Phone,
  Send,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { contactFormSchema } from '../shared/schemas';
import { validateUploadFile } from '../shared/utils';
import { HeroCarouselBackground, resolveSlidesFromIds, type HeroSlide } from '../components/HeroCarouselBackground';
import type {
  ContactParameters,
  FamilleService,
  MediaAsset,
  VitrineExperienceConfig,
} from '../types';

const CONTACT_FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: 'cnt-1',
    url: '/src/assets/images/signaletique_enseigne_1796348756503.jpg',
    alt: 'Siège et atelier de l’Agence CONCAM à Kaloum, Conakry',
  },
  {
    id: 'cnt-2',
    url: '/src/assets/images/hero_concam_atelier_clean_1796349605526.jpg',
    alt: 'Équipe de conseil et studio graphique CONCAM à Manquepas',
  },
  {
    id: 'cnt-3',
    url: '/src/assets/images/pole_creation_design_1796348754325.jpg',
    alt: 'Échantillons d’impression et devis personnalisés Agence CONCAM',
  },
];

export function ContactPage({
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
  const [searchParams] = useSearchParams();
  const initialFamilySlug = searchParams.get('famille') || '';
  const initialService = searchParams.get('service') || '';
  const initialSujet = searchParams.get('sujet') || '';

  const matchedFamily = families.find((f) => f.slug === initialFamilySlug);

  const [nom, setNom] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [courriel, setCourriel] = useState('');
  const [telephone, setTelephone] = useState('');
  const [familleService, setFamilleService] = useState(
    matchedFamily?.nom ?? families[0]?.nom ?? 'Objets publicitaires',
  );
  const [sujet, setSujet] = useState(
    initialSujet || (initialService ? `Demande de devis : ${initialService}` : ''),
  );
  const [corps, setCorps] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Contact & Devis — Agence CONCAM | Kaloum, Conakry';
  }, []);

  useEffect(() => {
    if (matchedFamily) {
      setFamilleService(matchedFamily.nom);
    } else if (!familleService && families[0]) {
      setFamilleService(families[0].nom);
    }
  }, [matchedFamily, families, familleService]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = contactFormSchema.safeParse({
      nom,
      organisation,
      courriel,
      telephone,
      familleService,
      sujet,
      corps,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Veuillez vérifier vos informations.');
      return;
    }

    if (file) {
      const check = validateUploadFile(file.type, file.size, 'contact');
      if (!check.valid) {
        setError(check.error ?? 'Pièce jointe invalide.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('nom', parsed.data.nom);
      formData.append('organisation', parsed.data.organisation);
      formData.append('courriel', parsed.data.courriel);
      formData.append('telephone', parsed.data.telephone);
      formData.append('familleService', parsed.data.familleService);
      formData.append('sujet', parsed.data.sujet);
      formData.append('corps', parsed.data.corps);
      if (file) {
        formData.append('piece_jointe', file);
      }

      const res = await apiFetch<{ success: boolean; id: string }>('/api/contact', {
        method: 'POST',
        body: formData,
      });
      setSubmittedId(res.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’envoi.');
    } finally {
      setSubmitting(false);
    }
  };

  const phones = contact?.telephones ?? ['+224 622 85 70 35', '+224 620 42 87 29', '+224 628 20 98 66'];
  const emails = contact?.courriels ?? ['agenceconcam@gmail.com', 'agenceconcam2@gmail.com'];
  const whatsappClean = (contact?.whatsapp_numero ?? '+224622857035').replace(/[^0-9]/g, '');
  const heroCarousel = vitrine?.hero_carousels?.['contact'];
  const heroSlides = resolveSlidesFromIds(
    heroCarousel?.media_ids,
    vitrineMediaMap,
    CONTACT_FALLBACK_SLIDES,
  );

  return (
    <div>
      {/* Hero carrousel défilant */}
      <section className="relative min-h-[38vh] flex items-center justify-center overflow-hidden bg-[#1A1A1A] text-white">
        <HeroCarouselBackground
          slides={heroSlides}
          mode={heroCarousel?.mode ?? 'balayage'}
          intervalMs={heroCarousel?.interval_ms ?? 4500}
          parallaxOffset={35}
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
          <span className="inline-block px-3.5 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold uppercase tracking-wider mb-4">
            Contact & Demande de devis
          </span>
          <h1
            className="font-display font-extrabold text-white tracking-tight"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
          >
            Parlons de votre projet
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/85 max-w-2xl mx-auto">
            Transmettez-nous vos besoins ou contactez directement notre équipe à Manquepas, Kaloum.
          </p>
        </div>
      </section>

      <section className="bg-[#F4F3F3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Colonne gauche : Formulaire structuré */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-black/10 p-6 sm:p-10">
            {submittedId ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <h2 className="font-display text-2xl font-extrabold text-[#1A1A1A]">
                  Demande envoyée avec succès
                </h2>
                <p className="text-sm sm:text-base text-[#1A1A1A]/75 max-w-lg mx-auto leading-relaxed">
                  Merci <strong>{nom}</strong>. Votre demande concernant « <strong>{familleService}</strong> » a bien été enregistrée et transmise à l’équipe CONCAM. Un accusé de réception a été émis vers <strong>{courriel}</strong>.
                </p>
                <p className="text-xs font-mono-tabular text-[#1A1A1A]/55">
                  Référence dossier : {submittedId}
                </p>
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedId(null);
                      setSujet('');
                      setCorps('');
                      setFile(null);
                    }}
                    className="px-6 py-3 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
                  >
                    Envoyer une autre demande
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-[#1A1A1A]">
                    Formulaire de demande de devis
                  </h2>
                  <p className="mt-1 text-sm text-[#1A1A1A]/70">
                    Les champs marqués d’un astérisque (*) sont obligatoires.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-[#B01E23] bg-[#B01E23]/8 px-4 py-3 text-sm font-medium text-[#7A1A1E]"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-nom" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
                      Nom complet *
                    </label>
                    <input
                      id="contact-nom"
                      type="text"
                      required
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      placeholder="Ex: Mamadou Diallo"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-org" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
                      Organisation / Entreprise
                    </label>
                    <input
                      id="contact-org"
                      type="text"
                      value={organisation}
                      onChange={(e) => setOrganisation(e.target.value)}
                      placeholder="Ex: Direction Commerciale"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
                      Courriel *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={courriel}
                      onChange={(e) => setCourriel(e.target.value)}
                      placeholder="vous@entreprise.gn"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-tel" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
                      Téléphone *
                    </label>
                    <input
                      id="contact-tel"
                      type="tel"
                      required
                      value={telephone}
                      onChange={(e) => setTelephone(e.target.value)}
                      placeholder="+224 622 00 00 00"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-famille" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
                      Famille de service souhaitée *
                    </label>
                    <select
                      id="contact-famille"
                      value={familleService}
                      onChange={(e) => setFamilleService(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 bg-white focus:outline-none focus:border-[#B01E23]"
                    >
                      {families.map((f) => (
                        <option key={f.id} value={f.nom}>
                          {f.nom}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="contact-sujet" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
                      Sujet *
                    </label>
                    <input
                      id="contact-sujet"
                      type="text"
                      required
                      value={sujet}
                      onChange={(e) => setSujet(e.target.value)}
                      placeholder="Ex: Devis 500 polos brodés"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
                    Détails du projet (quantités, formats, délais) *
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={5}
                    required
                    value={corps}
                    onChange={(e) => setCorps(e.target.value)}
                    placeholder="Précisez vos quantités souhaitées, dimensions, options de finition ou date de livraison espérée..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                  />
                </div>

                <div>
                  <label htmlFor="contact-file" className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
                    Pièce jointe facultative (image JPG/PNG/WebP ou PDF, max 10 Mo)
                  </label>
                  <div className="flex items-center gap-3">
                    <label
                      htmlFor="contact-file"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-black/15 bg-[#F4F3F3] hover:bg-black/5 text-xs font-semibold text-[#1A1A1A] cursor-pointer"
                    >
                      <Paperclip className="w-4 h-4 text-[#B01E23]" strokeWidth={1.5} />
                      <span>{file ? file.name : 'Joindre une maquette ou un cahier des charges'}</span>
                    </label>
                    <input
                      id="contact-file"
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      className="sr-only"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                    {file && (
                      <button
                        type="button"
                        onClick={() => setFile(null)}
                        className="text-xs text-[#B01E23] font-semibold underline cursor-pointer"
                      >
                        Retirer
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 text-sm sm:text-base font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" strokeWidth={1.5} />
                  <span>{submitting ? 'Envoi en cours...' : 'Envoyer la demande de devis'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Colonne droite : Coordonnées officielles administrables & plan d'accès (§5.5) */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-black/10 p-7 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
                  Coordonnées officielles
                </span>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#1A1A1A]">
                  Agence CONCAM — Kaloum
                </h2>
              </div>

              <div className="space-y-4 text-sm text-[#1A1A1A]/85">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#B01E23] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="font-semibold text-[#1A1A1A]">Adresse</p>
                    <p className="mt-0.5 leading-relaxed">
                      {contact?.adresse ??
                        'Manquepas, à environ 50 mètres de la Pharmacie Manquepas, Commune de Kaloum, Conakry — République de Guinée'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#B01E23] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="font-semibold text-[#1A1A1A]">Téléphones</p>
                    <div className="mt-1 space-y-1">
                      {phones.map((tel) => (
                        <a
                          key={tel}
                          href={`tel:${tel.replace(/\s+/g, '')}`}
                          className="block font-medium hover:text-[#B01E23] tabular-nums"
                        >
                          {tel}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#B01E23] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="font-semibold text-[#1A1A1A]">Courriels</p>
                    <div className="mt-1 space-y-1">
                      {emails.map((mail) => (
                        <a
                          key={mail}
                          href={`mailto:${mail}`}
                          className="block font-medium hover:text-[#B01E23]"
                        >
                          {mail}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#B01E23] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="font-semibold text-[#1A1A1A]">Horaires d’ouverture</p>
                    <p className="mt-1">Lundi au Jeudi : {contact?.horaires_lundi_jeudi ?? '08h00 – 13h00 et 14h00 – 17h00'}</p>
                    <p>Vendredi : {contact?.horaires_vendredi ?? '08h00 – 13h00 et 14h00 – 16h00'}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-black/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold text-white bg-[#1A1A1A] hover:bg-[#B01E23] rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                  <span>WhatsApp direct</span>
                </a>
                <a
                  href={contact?.facebook_url ?? 'https://www.facebook.com/Agenceconcam'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md transition-colors"
                >
                  <span>Page Facebook</span>
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              </div>
            </div>

            {/* Plan d'accès intégré Kaloum / Manquepas */}
            <div className="bg-white rounded-2xl border border-black/10 overflow-hidden">
              <div className="p-5 border-b border-black/8 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#1A1A1A]">
                    Plan d’accès — Manquepas, Kaloum
                  </h3>
                  <p className="text-xs text-[#1A1A1A]/65">
                    {contact?.repere_carte ?? 'À 50 m de la Pharmacie Manquepas, Conakry'}
                  </p>
                </div>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${contact?.latitude ?? 9.509167}&mlon=${contact?.longitude ?? -13.712222}#map=17/${contact?.latitude ?? 9.509167}/${contact?.longitude ?? -13.712222}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#B01E23] hover:underline whitespace-nowrap"
                >
                  Itinéraire
                </a>
              </div>
              <div className="relative h-56 bg-[#F4F3F3] flex flex-col items-center justify-center p-6 text-center">
                <svg viewBox="0 0 400 200" className="absolute inset-0 w-full h-full opacity-40" aria-hidden="true">
                  <path d="M0 40 L400 75 M0 120 L400 110 M80 0 L110 200 M260 0 L240 200" stroke="#1A1A1A" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
                  <rect x="145" y="75" width="90" height="45" rx="6" fill="#FFFFFF" stroke="#1A1A1A" strokeOpacity="0.25" />
                </svg>
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-11 h-11 rounded-full bg-[#B01E23] text-white flex items-center justify-center shadow-lg mb-2">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <p className="font-display text-sm font-bold text-[#1A1A1A]">
                    CONCAM SARL · Manquepas
                  </p>
                  <p className="text-xs text-[#1A1A1A]/70 mt-0.5 tabular-nums">
                    Kaloum, Conakry · {contact?.latitude?.toFixed(4) ?? '9.5092'}° N, {contact?.longitude?.toFixed(4) ?? '-13.7122'}° O
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
