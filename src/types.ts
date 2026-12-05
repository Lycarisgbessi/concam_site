export type PoleType = 'Création et Design' | 'Marquage et Impression';

export interface MediaAsset {
  id: string;
  type: 'image' | 'video';
  url: string;
  nom_fichier: string;
  texte_alternatif: string;
  largeur?: number | null;
  hauteur?: number | null;
  poids?: number;
  created_at?: string;
}

export interface ServiceOption {
  label: string;
  valeurs: string[];
}

export interface SousServiceSummary {
  id: string;
  slug: string;
  nom: string;
  famille_slug?: string;
  image?: MediaAsset | null;
}

export interface SousServiceItem {
  id: string;
  famille_id: string;
  famille_nom?: string;
  famille_slug?: string;
  slug: string;
  nom: string;
  description: string;
  options: ServiceOption[];
  usages: string[];
  images_ids?: string[];
  images: MediaAsset[];
  associes_ids?: string[];
  associes?: SousServiceSummary[];
  position: number;
  publie?: boolean;
  updated_at?: string;
}

export interface FamilleService {
  id: string;
  slug: string;
  nom: string;
  pole: PoleType;
  position: number;
  resume: string;
  description_longue: string;
  media_couverture_id?: string | null;
  media_couverture: MediaAsset | null;
  sous_services_count: number;
  exemples?: Array<{ id: string; slug: string; nom: string }>;
  sous_services?: SousServiceItem[];
  publie?: boolean;
}

export interface GalleryAlbum {
  id: string;
  slug: string;
  nom: string;
  famille_id: string | null;
  famille_nom?: string | null;
  position: number;
  publie?: boolean;
  items_count?: number;
}

export interface GalleryItem {
  id: string;
  album_id?: string | null;
  famille_id?: string | null;
  titre: string;
  legende: string;
  position: number;
  publie?: boolean;
  famille: { id: string; slug: string; nom: string } | null;
  album: { id: string; slug: string; nom: string } | null;
  famille_nom?: string | null;
  album_nom?: string | null;
  media: MediaAsset;
}

export interface ContactParameters {
  adresse: string;
  telephones: string[];
  courriels: string[];
  horaires_lundi_jeudi: string;
  horaires_vendredi: string;
  facebook_url: string;
  whatsapp_numero: string;
  latitude: number;
  longitude: number;
  repere_carte: string;
}

export interface PageRecord {
  id: string;
  slug: string;
  titre: string;
  hero_titre: string;
  hero_sous_titre: string;
  contenu: Record<string, unknown>;
  media: MediaAsset | null;
  mediaMap?: Record<string, MediaAsset>;
  updated_at: string;
}

export interface ContactMessageRecord {
  id: string;
  nom: string;
  organisation: string;
  courriel: string;
  telephone: string;
  famille_service: string;
  sujet: string;
  corps: string;
  piece_jointe_url: string | null;
  piece_jointe_nom: string | null;
  statut: 'nouveau' | 'lu' | 'traite' | 'archive';
  notes_internes: string;
  email_notif_statut: string;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  nom: string;
  role: 'admin' | 'editeur';
  actif?: number;
  created_at?: string;
}

export interface AuditEntry {
  id: string;
  utilisateur_id: string | null;
  utilisateur_nom: string;
  action: string;
  entite: string;
  entite_id: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface HeroCarouselConfig {
  mode: 'balayage' | 'fondu';
  interval_ms: number;
  media_ids: string[];
}

export interface ParallaxVideoSectionConfig {
  id: string;
  actif: boolean;
  placement: 'accueil_milieu' | 'services_bandeau';
  sur_titre: string;
  titre: string;
  sous_titre: string;
  cta_label: string;
  cta_href: string;
  media_id: string | null;
}

export interface PortraitVideoSlotItem {
  id: string;
  media_id: string;
  titre: string;
  sous_titre: string;
}

export interface PortraitFlankSlotConfig {
  id: string;
  actif: boolean;
  placement: 'accueil_services' | 'accueil_poles';
  badge: string;
  auto_retract: boolean;
  loop_playlist: boolean;
  videos: PortraitVideoSlotItem[];
}

export interface VitrineExperienceConfig {
  hero_carousels: Record<string, HeroCarouselConfig>;
  parallax_videos: ParallaxVideoSectionConfig[];
  portrait_docks: PortraitFlankSlotConfig[];
}

export interface ChatbotQaItem {
  id: string;
  categorie: string;
  question: string;
  mots_cles: string[];
  reponse: string;
  cta_label?: string;
  cta_href?: string;
  ordre: number;
  actif: boolean;
}

export interface ChatbotConfig {
  actif: boolean;
  titre: string;
  sous_titre: string;
  message_accueil: string;
  message_repli: string;
  qas: ChatbotQaItem[];
}


