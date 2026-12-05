export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export interface MediaReferenceSet {
  familyCoverIds: string[];
  subServiceImageIds: string[];
  galleryMediaIds: string[];
  pageMediaIds: string[];
  vitrineMediaIds?: string[];
}

export function canDeleteMedia(
  mediaId: string,
  refs: MediaReferenceSet,
): { allowed: boolean; reason?: string } {
  if (refs.familyCoverIds.includes(mediaId)) {
    return {
      allowed: false,
      reason: 'Suppression refusée : ce média est utilisé comme couverture d’une famille de services.',
    };
  }
  if (refs.subServiceImageIds.includes(mediaId)) {
    return {
      allowed: false,
      reason: 'Suppression refusée : ce média est référencé dans une ou plusieurs fiches de sous-services.',
    };
  }
  if (refs.galleryMediaIds.includes(mediaId)) {
    return {
      allowed: false,
      reason: 'Suppression refusée : ce média est publié ou rattaché à un élément de la galerie.',
    };
  }
  if (refs.pageMediaIds.includes(mediaId)) {
    return {
      allowed: false,
      reason: 'Suppression refusée : ce média est utilisé dans les contenus éditoriaux des pages.',
    };
  }
  if (refs.vitrineMediaIds?.includes(mediaId)) {
    return {
      allowed: false,
      reason: 'Suppression refusée : ce média est utilisé dans un carrousel, une section parallaxe ou une vitrine vidéo.',
    };
  }
  return { allowed: true };
}

export function canDeleteFamily(subServiceCount: number): { allowed: boolean; reason?: string } {
  if (subServiceCount > 0) {
    return {
      allowed: false,
      reason: `Suppression refusée : cette famille contient encore ${subServiceCount} sous-service(s) actif(s).`,
    };
  }
  return { allowed: true };
}

const CONTACT_ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const IMAGE_ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/svg+xml',
]);

const VIDEO_ALLOWED_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

export function validateUploadFile(
  mimeType: string,
  sizeBytes: number,
  kind: 'contact' | 'media',
): { valid: boolean; mediaType?: 'image' | 'video'; error?: string } {
  if (kind === 'contact') {
    if (!CONTACT_ALLOWED_MIMES.has(mimeType)) {
      return {
        valid: false,
        error: 'Format de pièce jointe non autorisé. Formats acceptés : JPG, PNG, WebP ou PDF.',
      };
    }
    if (sizeBytes > 10 * 1024 * 1024) {
      return {
        valid: false,
        error: 'La pièce jointe dépasse la taille maximale autorisée de 10 Mo.',
      };
    }
    return { valid: true };
  }

  if (IMAGE_ALLOWED_MIMES.has(mimeType)) {
    if (sizeBytes > 25 * 1024 * 1024) {
      return { valid: false, error: "L'image dépasse la taille maximale de 25 Mo." };
    }
    return { valid: true, mediaType: 'image' };
  }

  if (VIDEO_ALLOWED_MIMES.has(mimeType)) {
    if (sizeBytes > 100 * 1024 * 1024) {
      return { valid: false, error: 'La vidéo dépasse la limite contractuelle de 100 Mo.' };
    }
    return { valid: true, mediaType: 'video' };
  }

  return {
    valid: false,
    error: 'Type de fichier refusé. Utilisez des images (JPG, PNG, WebP, AVIF, SVG) ou des vidéos (MP4, WebM).',
  };
}

export function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = formulaSafe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export interface ContactMessageExportRow {
  id: string;
  created_at: string;
  nom: string;
  organisation: string;
  courriel: string;
  telephone: string;
  famille_service: string;
  sujet: string;
  statut: string;
  corps: string;
  notes_internes: string;
}

export function formatCsvMessages(rows: ContactMessageExportRow[]): string {
  const headers = [
    'ID',
    'Date',
    'Nom complet',
    'Organisation',
    'Courriel',
    'Téléphone',
    'Famille de service',
    'Sujet',
    'Statut',
    'Message',
    'Notes internes',
  ];
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(
      [
        row.id,
        row.created_at,
        row.nom,
        row.organisation,
        row.courriel,
        row.telephone,
        row.famille_service,
        row.sujet,
        row.statut,
        row.corps,
        row.notes_internes,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }
  return lines.join('\r\n');
}

export function checkRateLimit(
  bucket: Map<string, number[]>,
  key: string,
  maxRequests: number,
  windowMs: number,
  now = Date.now(),
): { allowed: boolean; retryAfterSec: number } {
  const cutoff = now - windowMs;
  const timestamps = (bucket.get(key) ?? []).filter((ts) => ts > cutoff);
  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    bucket.set(key, timestamps);
    return { allowed: false, retryAfterSec };
  }
  timestamps.push(now);
  bucket.set(key, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

export interface PortraitQueueStep {
  nextIndex: number;
  shouldRetract: boolean;
}

/**
 * Pure state-transition rule for the right-flank portrait motion-design dock.
 * Advances sequentially through configured portrait videos and retracts the dock
 * once the final video finishes (unless looping is enabled or autoRetract is false).
 */
export function advancePortraitVideoQueue(params: {
  currentIndex: number;
  totalVideos: number;
  autoRetract: boolean;
  loopPlaylist: boolean;
}): PortraitQueueStep {
  const { currentIndex, totalVideos, autoRetract, loopPlaylist } = params;
  if (totalVideos <= 0) {
    return { nextIndex: 0, shouldRetract: true };
  }
  const hasNext = currentIndex + 1 < totalVideos;
  if (hasNext) {
    return { nextIndex: currentIndex + 1, shouldRetract: false };
  }
  if (loopPlaylist) {
    return { nextIndex: 0, shouldRetract: false };
  }
  return {
    nextIndex: 0,
    shouldRetract: autoRetract,
  };
}

export function buildHeroSlideIds(primaryId: string | null | undefined, galleryIds: string[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  if (primaryId) {
    seen.add(primaryId);
    ordered.push(primaryId);
  }
  for (const id of galleryIds) {
    if (id && !seen.has(id)) {
      seen.add(id);
      ordered.push(id);
    }
  }
  return ordered;
}

export interface ChatbotMatchQa {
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

export interface ChatbotMatchConfig {
  message_repli: string;
  qas: ChatbotMatchQa[];
}

export interface ChatbotReplyResult {
  matched: ChatbotMatchQa | null;
  reply: string;
  ctaLabel?: string;
  ctaHref?: string;
  suggestions: ChatbotMatchQa[];
}

const CHAT_STOPWORDS = new Set([
  'le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'au', 'aux', 'et', 'ou',
  'a', 'en', 'pour', 'par', 'sur', 'avec', 'dans', 'est', 'sont', 'je', 'tu',
  'il', 'elle', 'nous', 'vous', 'ils', 'que', 'qui', 'quoi', 'quel', 'quelle',
  'quels', 'quelles', 'comment', 'est-ce', 'ce', 'cette', 'ces', 'mon', 'ma',
  'mes', 'votre', 'vos', 'plus', 'fait', 'faire', 'avez', 'avoir', 'bonjour',
  'salut', 'merci', 'svp',
]);

export function normalizeChatText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function matchChatbotReply(
  query: string,
  config: ChatbotMatchConfig,
): ChatbotReplyResult {
  const activeQas = [...config.qas]
    .filter((qa) => qa.actif)
    .sort((a, b) => a.ordre - b.ordre);

  const normalizedQuery = normalizeChatText(query);
  if (!normalizedQuery || activeQas.length === 0) {
    return {
      matched: null,
      reply: config.message_repli,
      ctaLabel: 'Nous contacter',
      ctaHref: '/contact?intent=devis',
      suggestions: activeQas.slice(0, 3),
    };
  }

  const tokens = normalizedQuery
    .split(' ')
    .filter((t) => t.length >= 2 && !CHAT_STOPWORDS.has(t));

  let bestQa: ChatbotMatchQa | null = null;
  let bestScore = 0;

  for (const qa of activeQas) {
    const normQuestion = normalizeChatText(qa.question);
    const normCategory = normalizeChatText(qa.categorie);
    const normKeywords = qa.mots_cles.map(normalizeChatText).filter(Boolean);

    if (normQuestion === normalizedQuery) {
      bestQa = qa;
      bestScore = 1000;
      break;
    }

    let score = 0;

    if (normQuestion.includes(normalizedQuery) && normalizedQuery.length >= 4) {
      score += 12;
    }

    for (const kw of normKeywords) {
      if (normalizedQuery === kw) {
        score += 14;
      } else if (normalizedQuery.includes(kw) && kw.length >= 3) {
        score += 8;
      }
    }

    for (const token of tokens) {
      if (normKeywords.some((kw) => kw === token || kw.split(' ').includes(token))) {
        score += 5;
      } else if (normKeywords.some((kw) => kw.includes(token) && token.length >= 4)) {
        score += 3;
      }

      if (normQuestion.split(' ').includes(token)) {
        score += 3;
      } else if (normQuestion.includes(token) && token.length >= 4) {
        score += 1.5;
      }

      if (normCategory.includes(token) && token.length >= 4) {
        score += 2;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestQa = qa;
    }
  }

  if (bestQa && bestScore >= 3) {
    const suggestions = activeQas
      .filter((q) => q.id !== bestQa!.id && q.categorie === bestQa!.categorie)
      .slice(0, 2);

    return {
      matched: bestQa,
      reply: bestQa.reponse,
      ctaLabel: bestQa.cta_label || undefined,
      ctaHref: bestQa.cta_href || undefined,
      suggestions:
        suggestions.length > 0
          ? suggestions
          : activeQas.filter((q) => q.id !== bestQa!.id).slice(0, 2),
    };
  }

  return {
    matched: null,
    reply: config.message_repli,
    ctaLabel: 'Demander un devis ou poser votre question',
    ctaHref: '/contact?intent=devis',
    suggestions: activeQas.slice(0, 3),
  };
}


