import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slugify,
  canDeleteMedia,
  canDeleteFamily,
  validateUploadFile,
  formatCsvMessages,
  checkRateLimit,
  advancePortraitVideoQueue,
  buildHeroSlideIds,
  matchChatbotReply,
} from './utils';
import {
  contactFormSchema,
  adminBootstrapSchema,
  vitrineExperienceSchema,
  chatbotConfigSchema,
} from './schemas';

test('slugify normalizes French accents and punctuation cleanly', () => {
  assert.equal(slugify('Objets publicitaires'), 'objets-publicitaires');
  assert.equal(slugify("Signalétique d'entreprise & LED"), 'signaletique-d-entreprise-led');
  assert.equal(slugify('Décoration numérique — 3D'), 'decoration-numerique-3d');
});

test('canDeleteMedia blocks deletion when media is referenced anywhere including vitrine', () => {
  const refs = {
    familyCoverIds: ['m-1'],
    subServiceImageIds: ['m-2'],
    galleryMediaIds: ['m-3'],
    pageMediaIds: ['m-4'],
    vitrineMediaIds: ['m-5'],
  };
  assert.equal(canDeleteMedia('m-1', refs).allowed, false);
  assert.equal(canDeleteMedia('m-2', refs).allowed, false);
  assert.equal(canDeleteMedia('m-3', refs).allowed, false);
  assert.equal(canDeleteMedia('m-4', refs).allowed, false);
  assert.equal(canDeleteMedia('m-5', refs).allowed, false);
  assert.equal(canDeleteMedia('m-free', refs).allowed, true);
});

test('canDeleteFamily enforces non-empty family guard', () => {
  assert.equal(canDeleteFamily(12).allowed, false);
  assert.equal(canDeleteFamily(0).allowed, true);
});

test('validateUploadFile enforces 10MB contact attachment and 100MB video caps', () => {
  assert.equal(validateUploadFile('application/pdf', 5 * 1024 * 1024, 'contact').valid, true);
  assert.equal(validateUploadFile('application/pdf', 11 * 1024 * 1024, 'contact').valid, false);
  assert.equal(validateUploadFile('application/x-msdownload', 1024, 'contact').valid, false);

  assert.equal(validateUploadFile('video/mp4', 90 * 1024 * 1024, 'media').mediaType, 'video');
  assert.equal(validateUploadFile('video/mp4', 105 * 1024 * 1024, 'media').valid, false);
  assert.equal(validateUploadFile('image/webp', 2 * 1024 * 1024, 'media').mediaType, 'image');
});

test('formatCsvMessages escapes quotes and spreadsheet formula injection', () => {
  const csv = formatCsvMessages([
    {
      id: '1',
      created_at: '2026-12-01',
      nom: '=CMD|calc',
      organisation: 'Entreprise "Conakry"',
      courriel: 'client@example.gn',
      telephone: '+224 622 00 00 00',
      famille_service: 'Objets publicitaires',
      sujet: 'Devis mugs',
      statut: 'nouveau',
      corps: 'Bonjour, merci.',
      notes_internes: '',
    },
  ]);
  assert.ok(csv.includes('"\'=CMD|calc"'));
  assert.ok(csv.includes('"Entreprise ""Conakry"""'));
});

test('checkRateLimit enforces sliding window limits', () => {
  const bucket = new Map<string, number[]>();
  const t0 = 1_000_000;
  assert.equal(checkRateLimit(bucket, 'ip1', 2, 60_000, t0).allowed, true);
  assert.equal(checkRateLimit(bucket, 'ip1', 2, 60_000, t0 + 1000).allowed, true);
  const blocked = checkRateLimit(bucket, 'ip1', 2, 60_000, t0 + 2000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 50);
  assert.equal(checkRateLimit(bucket, 'ip1', 2, 60_000, t0 + 61_000).allowed, true);
});

test('Zod schemas validate contact inquiry, password policy, and vitrine experience', () => {
  const okContact = contactFormSchema.safeParse({
    nom: 'Mamadou Diallo',
    courriel: 'mamadou@entreprise.gn',
    telephone: '+224 622 11 22 33',
    familleService: 'Impression papier',
    sujet: 'Commande brochures',
    corps: 'Nous souhaitons 500 brochures A4 quadri pour notre lancement.',
  });
  assert.equal(okContact.success, true);

  const shortPassword = adminBootstrapSchema.safeParse({
    nom: 'Admin CONCAM',
    email: 'admin@concam.com',
    password: 'short',
  });
  assert.equal(shortPassword.success, false);

  const okVitrine = vitrineExperienceSchema.safeParse({
    hero_carousels: {
      accueil: {
        mode: 'balayage',
        interval_ms: 4500,
        media_ids: ['11111111-1111-4111-8111-111111111101'],
      },
    },
    parallax_videos: [
      {
        id: 'px-1',
        actif: true,
        placement: 'accueil_milieu',
        sur_titre: 'Savoir-faire',
        titre: 'Atelier CONCAM en mouvement',
        sous_titre: 'Production interne à Kaloum.',
        cta_label: 'Découvrir',
        cta_href: '/services',
        media_id: '11111111-1111-4111-8111-111111111201',
      },
    ],
    portrait_docks: [
      {
        id: 'dock-1',
        actif: true,
        placement: 'accueil_services',
        badge: 'Motion Design',
        auto_retract: true,
        loop_playlist: false,
        videos: [
          {
            id: 'pv-1',
            media_id: '11111111-1111-4111-8111-111111111202',
            titre: 'Pôle Création',
            sous_titre: 'Identité & signalétique',
          },
        ],
      },
    ],
  });
  assert.equal(okVitrine.success, true);

  const okChatbot = chatbotConfigSchema.safeParse({
    actif: true,
    titre: 'Assistant CONCAM',
    sous_titre: 'Questions fréquentes',
    message_accueil: 'Bonjour ! Choisissez une question ou tapez un mot-clé.',
    message_repli: 'Contactez-nous au +224 622 85 70 35 ou via la page Contact.',
    qas: [
      {
        id: 'qa-1',
        categorie: 'Devis & Délais',
        question: 'Comment demander un devis ?',
        mots_cles: ['devis', 'tarif', 'prix'],
        reponse: 'Remplissez le formulaire de contact pour recevoir un devis sous 24h.',
        cta_label: 'Demander un devis',
        cta_href: '/contact?intent=devis',
        ordre: 1,
        actif: true,
      },
    ],
  });
  assert.equal(okChatbot.success, true);

  const badChatbot = chatbotConfigSchema.safeParse({
    actif: true,
    titre: 'Assistant',
    sous_titre: 'FAQ',
    message_accueil: 'Bonjour !',
    message_repli: 'Contactez-nous.',
    qas: [
      {
        id: 'qa-bad',
        categorie: 'Test',
        question: 'Test lien ?',
        mots_cles: [],
        reponse: 'Réponse de test valide.',
        cta_label: 'Cliquez',
        cta_href: 'javascript:alert(1)',
        ordre: 1,
        actif: true,
      },
    ],
  });
  assert.equal(badChatbot.success, false);
});

test('matchChatbotReply resolves accent-insensitive keywords, ignores inactive Q&As, and falls back cleanly', () => {
  const config = {
    message_repli: 'Je n’ai pas trouvé de réponse exacte. Notre équipe de Kaloum vous répond rapidement.',
    qas: [
      {
        id: 'qa-horaires',
        categorie: 'Agence & Contact',
        question: 'Quels sont vos horaires d’ouverture à Kaloum ?',
        mots_cles: ['horaires', 'ouverture', 'adresse', 'manquepas', 'kaloum'],
        reponse: 'Nous sommes ouverts du lundi au jeudi de 8h à 17h et le vendredi jusqu’à 16h à Manquepas.',
        cta_label: 'Voir la carte',
        cta_href: '/contact',
        ordre: 1,
        actif: true,
      },
      {
        id: 'qa-enseigne',
        categorie: 'Services',
        question: 'Fabriquez-vous des enseignes lumineuses LED ?',
        mots_cles: ['enseigne', 'led', 'signaletique', 'totem'],
        reponse: 'Oui, nous concevons et posons des enseignes 3D LED, lettres boîtiers et totems sur mesure.',
        cta_label: 'Signalétique',
        cta_href: '/services/signaletique-entreprise',
        ordre: 2,
        actif: true,
      },
      {
        id: 'qa-hidden',
        categorie: 'Services',
        question: 'Offre archivée secrète',
        mots_cles: ['archive', 'secrete'],
        reponse: 'Ne doit pas apparaître.',
        ordre: 3,
        actif: false,
      },
    ],
  };

  const match1 = matchChatbotReply('Où est située votre agence à Kaloum et vos horaires ?', config);
  assert.equal(match1.matched?.id, 'qa-horaires');
  assert.equal(match1.ctaHref, '/contact');

  const match2 = matchChatbotReply('Je cherche une signalétique LED pour ma façade', config);
  assert.equal(match2.matched?.id, 'qa-enseigne');

  const matchInactive = matchChatbotReply('archive secrete', config);
  assert.equal(matchInactive.matched, null);

  const fallback = matchChatbotReply('astronomie quantique', config);
  assert.equal(fallback.matched, null);
  assert.equal(fallback.reply, config.message_repli);
  assert.ok(fallback.suggestions.length >= 1);
});

test('advancePortraitVideoQueue plays videos in sequence and retracts on completion', () => {
  assert.deepEqual(
    advancePortraitVideoQueue({
      currentIndex: 0,
      totalVideos: 3,
      autoRetract: true,
      loopPlaylist: false,
    }),
    { nextIndex: 1, shouldRetract: false },
  );

  assert.deepEqual(
    advancePortraitVideoQueue({
      currentIndex: 2,
      totalVideos: 3,
      autoRetract: true,
      loopPlaylist: false,
    }),
    { nextIndex: 0, shouldRetract: true },
  );

  assert.deepEqual(
    advancePortraitVideoQueue({
      currentIndex: 2,
      totalVideos: 3,
      autoRetract: true,
      loopPlaylist: true,
    }),
    { nextIndex: 0, shouldRetract: false },
  );

  assert.deepEqual(
    advancePortraitVideoQueue({
      currentIndex: 0,
      totalVideos: 0,
      autoRetract: true,
      loopPlaylist: false,
    }),
    { nextIndex: 0, shouldRetract: true },
  );
});

test('buildHeroSlideIds deduplicates while preserving primary visual first', () => {
  assert.deepEqual(buildHeroSlideIds('a', ['b', 'a', 'c']), ['a', 'b', 'c']);
  assert.deepEqual(buildHeroSlideIds(null, ['b', 'c', 'b']), ['b', 'c']);
});


