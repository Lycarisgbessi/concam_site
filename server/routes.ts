import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Router } from 'express';
import multer from 'multer';
import { db, nowIso, UPLOADS_DIR } from './db';
import {
  adminBootstrapSchema,
  albumInputSchema,
  chatbotConfigSchema,
  contactFormSchema,
  contactSettingsSchema,
  familleInputSchema,
  itemGalerieInputSchema,
  loginSchema,
  mediaUpdateSchema,
  messageReplySchema,
  messageUpdateSchema,
  pageUpdateSchema,
  passwordForgotSchema,
  passwordResetSchema,
  sousServiceInputSchema,
  userCreateSchema,
  userUpdateSchema,
  vitrineExperienceSchema,
} from '../src/shared/schemas';
import { DEFAULT_CHATBOT_CONFIG, DEFAULT_VITRINE_EXPERIENCE } from './seedData';
import type { ChatbotConfig, VitrineExperienceConfig } from '../src/types';
import {
  canDeleteFamily,
  canDeleteMedia,
  checkRateLimit,
  formatCsvMessages,
  slugify,
  validateUploadFile,
  type ContactMessageExportRow,
} from '../src/shared/utils';
import {
  clearSessionCookie,
  contactRateBucket,
  dispatchTransactionalEmail,
  hashPasswordArgon2id,
  logAudit,
  loginRateBucket,
  requireAdmin,
  requireAuth,
  setSessionCookie,
  signSessionToken,
  verifyPasswordArgon2id,
  type AuthenticatedRequest,
} from './security';

const uploadStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '') || '.bin';
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const uploadContact = multer({
  storage: uploadStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

const uploadMedia = multer({
  storage: uploadStorage,
  limits: { fileSize: 100 * 1024 * 1024 },
});

function removeUploadedFileSafely(filename: string): void {
  const safePath = path.resolve(UPLOADS_DIR, path.basename(filename));
  if (safePath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(safePath)) {
    fs.unlinkSync(safePath);
  }
}

function getClientIp(req: express.Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function getMediaMap(): Map<
  string,
  { id: string; type: string; url: string; nom_fichier: string; texte_alternatif: string; largeur: number | null; hauteur: number | null; poids: number }
> {
  const rows = db
    .prepare('SELECT id, type, url, nom_fichier, texte_alternatif, largeur, hauteur, poids FROM media')
    .all() as Array<{
    id: string;
    type: string;
    url: string;
    nom_fichier: string;
    texte_alternatif: string;
    largeur: number | null;
    hauteur: number | null;
    poids: number;
  }>;
  return new Map(rows.map((m) => [m.id, m]));
}

export function createApiRouter(): Router {
  const router = express.Router();

  // ==========================================
  // PUBLIC API ENDPOINTS (Table 11)
  // ==========================================

  router.get('/services', (_req, res) => {
    const mediaMap = getMediaMap();
    const families = db
      .prepare(
        `SELECT id, slug, nom, pole, position, resume, description_longue, media_couverture_id, publie
         FROM famille_service
         WHERE deleted_at IS NULL AND publie = 1
         ORDER BY position ASC, nom ASC`,
      )
      .all() as Array<Record<string, unknown>>;

    const subs = db
      .prepare(
        `SELECT id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position
         FROM sous_service
         WHERE deleted_at IS NULL AND publie = 1
         ORDER BY position ASC, nom ASC`,
      )
      .all() as Array<Record<string, unknown>>;

    const subsByFam = new Map<string, Array<Record<string, unknown>>>();
    for (const s of subs) {
      const famId = String(s.famille_id);
      const arr = subsByFam.get(famId) ?? [];
      const imageIds = JSON.parse(String(s.images_json || '[]')) as string[];
      arr.push({
        id: s.id,
        famille_id: famId,
        slug: s.slug,
        nom: s.nom,
        description: s.description,
        options: JSON.parse(String(s.options_json || '[]')),
        usages: JSON.parse(String(s.usages_json || '[]')),
        images: imageIds.map((mid) => mediaMap.get(mid)).filter(Boolean),
        associes_ids: JSON.parse(String(s.associes_json || '[]')),
        position: s.position,
      });
      subsByFam.set(famId, arr);
    }

    const enriched = families.map((f) => {
      const fid = String(f.id);
      const items = subsByFam.get(fid) ?? [];
      return {
        id: fid,
        slug: f.slug,
        nom: f.nom,
        pole: f.pole,
        position: f.position,
        resume: f.resume,
        description_longue: f.description_longue,
        media_couverture: f.media_couverture_id ? mediaMap.get(String(f.media_couverture_id)) ?? null : null,
        sous_services_count: items.length,
        exemples: items.slice(0, 3).map((x) => ({ id: x.id, slug: x.slug, nom: x.nom })),
        sous_services: items,
      };
    });

    res.json({ families: enriched });
  });

  router.get('/services/:slug', (req, res) => {
    const mediaMap = getMediaMap();
    const fam = db
      .prepare(
        `SELECT id, slug, nom, pole, position, resume, description_longue, media_couverture_id
         FROM famille_service
         WHERE slug = ? AND deleted_at IS NULL AND publie = 1`,
      )
      .get(req.params.slug) as Record<string, unknown> | undefined;

    if (!fam) {
      res.status(404).json({ error: 'Famille de services introuvable.' });
      return;
    }

    const subs = db
      .prepare(
        `SELECT id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position
         FROM sous_service
         WHERE famille_id = ? AND deleted_at IS NULL AND publie = 1
         ORDER BY position ASC, nom ASC`,
      )
      .all(String(fam.id)) as Array<Record<string, unknown>>;

    const subMap = new Map(subs.map((s) => [String(s.id), s]));

    const formattedSubs = subs.map((s) => {
      const imageIds = JSON.parse(String(s.images_json || '[]')) as string[];
      const associesIds = JSON.parse(String(s.associes_json || '[]')) as string[];
      return {
        id: s.id,
        famille_id: s.famille_id,
        slug: s.slug,
        nom: s.nom,
        description: s.description,
        options: JSON.parse(String(s.options_json || '[]')),
        usages: JSON.parse(String(s.usages_json || '[]')),
        images: imageIds.map((mid) => mediaMap.get(mid)).filter(Boolean),
        associes: associesIds
          .map((aid) => subMap.get(aid))
          .filter((x): x is Record<string, unknown> => Boolean(x))
          .map((x) => ({ id: x.id, slug: x.slug, nom: x.nom })),
        position: s.position,
      };
    });

    res.json({
      family: {
        id: fam.id,
        slug: fam.slug,
        nom: fam.nom,
        pole: fam.pole,
        position: fam.position,
        resume: fam.resume,
        description_longue: fam.description_longue,
        media_couverture: fam.media_couverture_id ? mediaMap.get(String(fam.media_couverture_id)) ?? null : null,
      },
      sous_services: formattedSubs,
    });
  });

  router.get('/services/:familleSlug/:sousServiceSlug', (req, res) => {
    const mediaMap = getMediaMap();
    const fam = db
      .prepare(
        `SELECT id, slug, nom, pole, resume, media_couverture_id
         FROM famille_service
         WHERE slug = ? AND deleted_at IS NULL AND publie = 1`,
      )
      .get(req.params.familleSlug) as Record<string, unknown> | undefined;

    if (!fam) {
      res.status(404).json({ error: 'Famille introuvable.' });
      return;
    }

    const sub = db
      .prepare(
        `SELECT id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position
         FROM sous_service
         WHERE famille_id = ? AND slug = ? AND deleted_at IS NULL AND publie = 1`,
      )
      .get(String(fam.id), req.params.sousServiceSlug) as Record<string, unknown> | undefined;

    if (!sub) {
      res.status(404).json({ error: 'Fiche de sous-service introuvable.' });
      return;
    }

    const peerRows = db
      .prepare(
        `SELECT id, slug, nom, images_json
         FROM sous_service
         WHERE famille_id = ? AND id != ? AND deleted_at IS NULL AND publie = 1
         ORDER BY position ASC`,
      )
      .all(String(fam.id), String(sub.id)) as Array<Record<string, unknown>>;

    const peerById = new Map(peerRows.map((p) => [String(p.id), p]));
    const assocIds = JSON.parse(String(sub.associes_json || '[]')) as string[];
    const assocList = assocIds
      .map((aid) => peerById.get(aid))
      .filter((x): x is Record<string, unknown> => Boolean(x));
    const fallbackAssoc = assocList.length > 0 ? assocList : peerRows.slice(0, 3);

    const imageIds = JSON.parse(String(sub.images_json || '[]')) as string[];

    res.json({
      family: {
        id: fam.id,
        slug: fam.slug,
        nom: fam.nom,
        pole: fam.pole,
        resume: fam.resume,
      },
      sous_service: {
        id: sub.id,
        slug: sub.slug,
        nom: sub.nom,
        description: sub.description,
        options: JSON.parse(String(sub.options_json || '[]')),
        usages: JSON.parse(String(sub.usages_json || '[]')),
        images: imageIds.map((mid) => mediaMap.get(mid)).filter(Boolean),
        associes: fallbackAssoc.map((p) => {
          const pImgs = JSON.parse(String(p.images_json || '[]')) as string[];
          return {
            id: p.id,
            slug: p.slug,
            nom: p.nom,
            famille_slug: fam.slug,
            image: pImgs[0] ? mediaMap.get(pImgs[0]) ?? null : null,
          };
        }),
      },
    });
  });

  router.get('/galerie', (req, res) => {
    const mediaMap = getMediaMap();
    const familleFilter = typeof req.query.famille === 'string' ? req.query.famille : '';
    const typeFilter = typeof req.query.type === 'string' ? req.query.type : '';

    const families = db
      .prepare(
        `SELECT id, slug, nom FROM famille_service WHERE deleted_at IS NULL AND publie = 1 ORDER BY position ASC`,
      )
      .all() as Array<{ id: string; slug: string; nom: string }>;
    const familyById = new Map(families.map((f) => [f.id, f]));

    const albums = db
      .prepare(
        `SELECT id, slug, nom, famille_id, position FROM album_galerie WHERE deleted_at IS NULL AND publie = 1 ORDER BY position ASC`,
      )
      .all() as Array<{ id: string; slug: string; nom: string; famille_id: string | null; position: number }>;
    const albumById = new Map(albums.map((a) => [a.id, a]));

    const rawItems = db
      .prepare(
        `SELECT id, album_id, famille_id, media_id, titre, legende, position, created_at
         FROM item_galerie
         WHERE deleted_at IS NULL AND publie = 1
         ORDER BY position ASC, created_at DESC`,
      )
      .all() as Array<{
      id: string;
      album_id: string | null;
      famille_id: string | null;
      media_id: string;
      titre: string;
      legende: string;
      position: number;
      created_at: string;
    }>;

    const allItems = rawItems
      .map((item) => {
        const media = mediaMap.get(item.media_id);
        if (!media) return null;
        const fam = item.famille_id ? familyById.get(item.famille_id) ?? null : null;
        const alb = item.album_id ? albumById.get(item.album_id) ?? null : null;
        return {
          id: item.id,
          titre: item.titre,
          legende: item.legende,
          position: item.position,
          famille: fam,
          album: alb ? { id: alb.id, slug: alb.slug, nom: alb.nom } : null,
          media,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const filtered = allItems.filter((item) => {
      if (familleFilter && familleFilter !== 'toutes' && item.famille?.slug !== familleFilter) {
        return false;
      }
      if (typeFilter && (typeFilter === 'image' || typeFilter === 'video') && item.media.type !== typeFilter) {
        return false;
      }
      return true;
    });

    res.json({
      total: allItems.length,
      filtered_count: filtered.length,
      families,
      albums,
      items: filtered,
    });
  });

  router.get('/pages/:slug', (req, res) => {
    const mediaMap = getMediaMap();
    const row = db
      .prepare(
        `SELECT id, slug, titre, hero_titre, hero_sous_titre, contenu_json, media_id, updated_at
         FROM page
         WHERE slug = ? AND publie = 1`,
      )
      .get(req.params.slug) as Record<string, unknown> | undefined;

    if (!row) {
      res.status(404).json({ error: 'Page introuvable.' });
      return;
    }

    res.json({
      page: {
        id: row.id,
        slug: row.slug,
        titre: row.titre,
        hero_titre: row.hero_titre,
        hero_sous_titre: row.hero_sous_titre,
        contenu: JSON.parse(String(row.contenu_json || '{}')),
        media: row.media_id ? mediaMap.get(String(row.media_id)) ?? null : null,
        updated_at: row.updated_at,
        mediaMap: Object.fromEntries(mediaMap.entries()),
      },
    });
  });

  router.get('/parametres', (_req, res) => {
    const row = db.prepare('SELECT valeur_json, updated_at FROM parametre_site WHERE cle = ?').get('contact_info') as
      | { valeur_json: string; updated_at: string }
      | undefined;
    if (!row) {
      res.status(404).json({ error: 'Paramètres introuvables.' });
      return;
    }
    res.json({
      contact: JSON.parse(row.valeur_json),
      updated_at: row.updated_at,
    });
  });

  router.get('/vitrine', (_req, res) => {
    const mediaMap = getMediaMap();
    const row = db
      .prepare('SELECT valeur_json, updated_at FROM parametre_site WHERE cle = ?')
      .get('vitrine_experience') as { valeur_json: string; updated_at: string } | undefined;
    const config: VitrineExperienceConfig = row
      ? (JSON.parse(row.valeur_json) as VitrineExperienceConfig)
      : DEFAULT_VITRINE_EXPERIENCE;
    res.json({
      config,
      mediaMap: Object.fromEntries(mediaMap.entries()),
      updated_at: row?.updated_at ?? null,
    });
  });

  router.get('/chatbot', (_req, res) => {
    const row = db
      .prepare('SELECT valeur_json, updated_at FROM parametre_site WHERE cle = ?')
      .get('chatbot_config') as { valeur_json: string; updated_at: string } | undefined;
    const config: ChatbotConfig = row
      ? (JSON.parse(row.valeur_json) as ChatbotConfig)
      : DEFAULT_CHATBOT_CONFIG;
    res.json({
      config,
      updated_at: row?.updated_at ?? null,
    });
  });

  router.post(
    '/contact',
    uploadContact.single('piece_jointe'),
    async (req, res) => {
      const ip = getClientIp(req);
      const rl = checkRateLimit(contactRateBucket, ip, 6, 10 * 60 * 1000);
      if (!rl.allowed) {
        if (req.file) removeUploadedFileSafely(req.file.filename);
        res.status(429).json({
          error: `Trop de demandes envoyées. Merci de patienter ${rl.retryAfterSec} secondes avant de réessayer.`,
        });
        return;
      }

      if (req.file) {
        const check = validateUploadFile(req.file.mimetype, req.file.size, 'contact');
        if (!check.valid) {
          removeUploadedFileSafely(req.file.filename);
          res.status(400).json({ error: check.error });
          return;
        }
      }

      const parsed = contactFormSchema.safeParse(req.body);
      if (!parsed.success) {
        if (req.file) removeUploadedFileSafely(req.file.filename);
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Veuillez vérifier les champs du formulaire.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const data = parsed.data;
      const msgId = crypto.randomUUID();
      const now = nowIso();
      const pieceUrl = req.file ? `/uploads/${req.file.filename}` : null;
      const pieceNom = req.file ? req.file.originalname : null;

      // Dispatch notification email (non-blocking truth: DB is source of truth per §6.4)
      const contactSettingsRow = db
        .prepare('SELECT valeur_json FROM parametre_site WHERE cle = ?')
        .get('contact_info') as { valeur_json: string } | undefined;
      const agencyEmails = contactSettingsRow
        ? ((JSON.parse(contactSettingsRow.valeur_json).courriels as string[]) ?? ['agenceconcam@gmail.com'])
        : ['agenceconcam@gmail.com'];

      const agencyNotif = await dispatchTransactionalEmail({
        to: agencyEmails,
        subject: `[CONCAM Site] Nouvelle demande — ${data.familleService} (${data.nom})`,
        text: `Expéditeur : ${data.nom} (${data.organisation || 'Particulier'})\nCourriel : ${data.courriel}\nTéléphone : ${data.telephone}\nService : ${data.familleService}\nSujet : ${data.sujet}\n\n${data.corps}\n\nConsulter dans /admin (Messagerie) : /admin`,
      });

      await dispatchTransactionalEmail({
        to: [data.courriel],
        subject: 'Agence CONCAM — Accusé de réception de votre demande',
        text: `Bonjour ${data.nom},\n\nNous avons bien reçu votre message concernant "${data.sujet}" (${data.familleService}).\nNotre équipe à Kaloum, Conakry vous répondra dans les meilleurs délais.\n\nCordialement,\nAgence CONCAM SARL — Pour une communication bien orchestrée`,
      });

      db.prepare(
        `INSERT INTO message_contact (id, nom, organisation, courriel, telephone, famille_service, sujet, corps, piece_jointe_url, piece_jointe_nom, statut, notes_internes, email_notif_statut, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'nouveau', '', ?, ?, ?)`,
      ).run(
        msgId,
        data.nom,
        data.organisation || '',
        data.courriel,
        data.telephone,
        data.familleService,
        data.sujet,
        data.corps,
        pieceUrl,
        pieceNom,
        agencyNotif.status,
        now,
        now,
      );

      res.status(201).json({
        success: true,
        id: msgId,
        message: 'Votre demande a bien été transmise à l’Agence CONCAM. Un accusé de réception a été enregistré.',
      });
    },
  );

  // ==========================================
  // ADMIN AUTH & SECURITY (Module 1)
  // ==========================================

  router.get('/admin/auth/status', async (req: AuthenticatedRequest, res) => {
    const userCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
    const requiresPasscode = Boolean(process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim());

    // Check if caller already holds a valid session
    let authenticated = false;
    let user: { id: string; email: string; nom: string; role: string } | null = null;

    const authHeader = req.headers.authorization;
    const cookies = req.headers.cookie ?? '';
    const match = cookies.match(/concam_admin_session=([^;]+)/);
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : match
        ? decodeURIComponent(match[1])
        : undefined;

    if (token) {
      const { verifySessionToken } = await import('./security');
      const payload = await verifySessionToken(token);
      if (payload) {
        const dbUser = db
          .prepare('SELECT id, email, nom, role, actif FROM users WHERE id = ?')
          .get(payload.sub) as
          | { id: string; email: string; nom: string; role: string; actif: number }
          | undefined;
        if (dbUser && dbUser.actif === 1) {
          authenticated = true;
          user = { id: dbUser.id, email: dbUser.email, nom: dbUser.nom, role: dbUser.role };
        }
      }
    }

    res.json({
      needsSetup: userCount === 0,
      requiresPasscode,
      authenticated,
      user,
    });
  });

  router.post('/admin/bootstrap', async (req, res) => {
    const userCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
    if (userCount > 0) {
      res.status(403).json({ error: 'Un compte administrateur existe déjà.' });
      return;
    }

    const parsed = adminBootstrapSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }

    const configuredPasscode = process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim();
    if (configuredPasscode && parsed.data.bootstrapPasscode !== configuredPasscode) {
      res.status(403).json({ error: 'Code d’autorisation d’initialisation invalide.' });
      return;
    }

    const id = crypto.randomUUID();
    const now = nowIso();
    const hash = await hashPasswordArgon2id(parsed.data.password);
    const email = parsed.data.email.toLowerCase();

    db.prepare(
      `INSERT INTO users (id, email, password_hash, nom, role, actif, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'admin', 1, ?, ?)`,
    ).run(id, email, hash, parsed.data.nom, now, now);

    logAudit({
      utilisateurId: id,
      utilisateurNom: parsed.data.nom,
      action: 'creation',
      entite: 'users',
      entiteId: id,
      details: { event: 'initial_admin_bootstrap', email },
    });

    const token = await signSessionToken({ sub: id, email, nom: parsed.data.nom, role: 'admin' });
    setSessionCookie(req, res, token);

    res.status(201).json({
      token,
      user: { id, email, nom: parsed.data.nom, role: 'admin' },
    });
  });

  router.post('/admin/connexion', async (req, res) => {
    const ip = getClientIp(req);
    const rl = checkRateLimit(loginRateBucket, ip, 8, 5 * 60 * 1000);
    if (!rl.allowed) {
      res.status(429).json({
        error: `Trop de tentatives de connexion. Réessayez dans ${rl.retryAfterSec} secondes.`,
      });
      return;
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Identifiants invalides.' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = db
      .prepare('SELECT id, email, password_hash, nom, role, actif FROM users WHERE email = ?')
      .get(email) as
      | { id: string; email: string; password_hash: string; nom: string; role: 'admin' | 'editeur'; actif: number }
      | undefined;

    if (!user || user.actif !== 1) {
      res.status(401).json({ error: 'Courriel ou mot de passe incorrect.' });
      return;
    }

    const valid = await verifyPasswordArgon2id(parsed.data.password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: 'Courriel ou mot de passe incorrect.' });
      return;
    }

    const token = await signSessionToken({
      sub: user.id,
      email: user.email,
      nom: user.nom,
      role: user.role,
    });
    setSessionCookie(req, res, token);

    logAudit({
      utilisateurId: user.id,
      utilisateurNom: user.nom,
      action: 'connexion',
      entite: 'users',
      entiteId: user.id,
      details: { email: user.email },
    });

    res.json({
      token,
      user: { id: user.id, email: user.email, nom: user.nom, role: user.role },
    });
  });

  router.post('/admin/deconnexion', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ success: true });
  });

  router.post('/admin/mot-de-passe-oublie', async (req, res) => {
    const parsed = passwordForgotSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Adresse courriel invalide.' });
      return;
    }
    const email = parsed.data.email.toLowerCase();
    const user = db.prepare('SELECT id, nom, email FROM users WHERE email = ? AND actif = 1').get(email) as
      | { id: string; nom: string; email: string }
      | undefined;

    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      db.prepare(
        `INSERT INTO password_reset_tokens (token_hash, user_id, expires_at, used, created_at)
         VALUES (?, ?, ?, 0, ?)`,
      ).run(tokenHash, user.id, expiresAt, nowIso());

      await dispatchTransactionalEmail({
        to: [user.email],
        subject: 'Agence CONCAM — Réinitialisation de votre mot de passe',
        text: `Bonjour ${user.nom},\n\nUtilisez ce code de réinitialisation (valide 1 heure) : ${rawToken}\n`,
      });
    }

    // Always return generic response to avoid user enumeration
    res.json({
      success: true,
      message: 'Si ce courriel est associé à un compte actif, les instructions de réinitialisation ont été envoyées.',
    });
  });

  router.post('/admin/reinitialiser-mot-de-passe', async (req, res) => {
    const parsed = passwordResetSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const tokenHash = crypto.createHash('sha256').update(parsed.data.token).digest('hex');
    const row = db
      .prepare('SELECT token_hash, user_id, expires_at, used FROM password_reset_tokens WHERE token_hash = ?')
      .get(tokenHash) as
      | { token_hash: string; user_id: string; expires_at: string; used: number }
      | undefined;

    if (!row || row.used === 1 || new Date(row.expires_at).getTime() < Date.now()) {
      res.status(400).json({ error: 'Jeton de réinitialisation invalide ou expiré.' });
      return;
    }

    const newHash = await hashPasswordArgon2id(parsed.data.password);
    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(newHash, nowIso(), row.user_id);
    db.prepare('UPDATE password_reset_tokens SET used = 1 WHERE token_hash = ?').run(tokenHash);

    res.json({ success: true, message: 'Mot de passe mis à jour avec succès.' });
  });

  router.get('/admin/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.adminUser });
  });

  // Admin Users management (Admin role only)
  router.get('/admin/utilisateurs', requireAuth, requireAdmin, (_req, res) => {
    const users = db
      .prepare('SELECT id, email, nom, role, actif, created_at, updated_at FROM users ORDER BY created_at ASC')
      .all();
    res.json({ users });
  });

  router.post('/admin/utilisateurs', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res) => {
    const parsed = userCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const email = parsed.data.email.toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      res.status(409).json({ error: 'Un compte avec ce courriel existe déjà.' });
      return;
    }

    const id = crypto.randomUUID();
    const now = nowIso();
    const hash = await hashPasswordArgon2id(parsed.data.password);
    db.prepare(
      `INSERT INTO users (id, email, password_hash, nom, role, actif, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
    ).run(id, email, hash, parsed.data.nom, parsed.data.role, now, now);

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'users',
      entiteId: id,
      details: { email, role: parsed.data.role },
    });

    res.status(201).json({ id, email, nom: parsed.data.nom, role: parsed.data.role, actif: 1 });
  });

  router.patch('/admin/utilisateurs/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res) => {
    const parsed = userUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }

    const existing = db.prepare('SELECT id, nom, role, actif FROM users WHERE id = ?').get(req.params.id) as
      | { id: string; nom: string; role: string; actif: number }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Utilisateur introuvable.' });
      return;
    }

    if (req.params.id === req.adminUser!.sub && parsed.data.actif === false) {
      res.status(400).json({ error: 'Vous ne pouvez pas désactiver votre propre compte administrateur.' });
      return;
    }

    const newNom = parsed.data.nom ?? existing.nom;
    const newRole = parsed.data.role ?? existing.role;
    const newActif = parsed.data.actif !== undefined ? (parsed.data.actif ? 1 : 0) : existing.actif;
    const now = nowIso();

    if (parsed.data.password) {
      const newHash = await hashPasswordArgon2id(parsed.data.password);
      db.prepare('UPDATE users SET nom = ?, role = ?, actif = ?, password_hash = ?, updated_at = ? WHERE id = ?').run(
        newNom,
        newRole,
        newActif,
        newHash,
        now,
        req.params.id,
      );
    } else {
      db.prepare('UPDATE users SET nom = ?, role = ?, actif = ?, updated_at = ? WHERE id = ?').run(
        newNom,
        newRole,
        newActif,
        now,
        req.params.id,
      );
    }

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'users',
      entiteId: String(req.params.id),
      details: { nom: newNom, role: newRole, actif: newActif },
    });

    res.json({ success: true });
  });

  // ==========================================
  // MODULE 2 : VUE D'ENSEMBLE
  // ==========================================
  router.get('/admin/dashboard', requireAuth, (_req, res) => {
    const newMessages = (db.prepare("SELECT COUNT(*) as c FROM message_contact WHERE statut = 'nouveau'").get() as { c: number }).c;
    const totalMessages = (db.prepare('SELECT COUNT(*) as c FROM message_contact').get() as { c: number }).c;
    const publishedFamilies = (db.prepare('SELECT COUNT(*) as c FROM famille_service WHERE deleted_at IS NULL AND publie = 1').get() as { c: number }).c;
    const totalFamilies = (db.prepare('SELECT COUNT(*) as c FROM famille_service WHERE deleted_at IS NULL').get() as { c: number }).c;
    const publishedServices = (db.prepare('SELECT COUNT(*) as c FROM sous_service WHERE deleted_at IS NULL AND publie = 1').get() as { c: number }).c;
    const totalServices = (db.prepare('SELECT COUNT(*) as c FROM sous_service WHERE deleted_at IS NULL').get() as { c: number }).c;
    const publishedGallery = (db.prepare('SELECT COUNT(*) as c FROM item_galerie WHERE deleted_at IS NULL AND publie = 1').get() as { c: number }).c;
    const totalMedia = (db.prepare('SELECT COUNT(*) as c FROM media').get() as { c: number }).c;
    const recentMedia = db.prepare('SELECT id, type, url, nom_fichier, texte_alternatif, created_at FROM media ORDER BY created_at DESC LIMIT 6').all();
    const recentMessages = db
      .prepare('SELECT id, nom, organisation, famille_service, sujet, statut, created_at FROM message_contact ORDER BY created_at DESC LIMIT 5')
      .all();
    const recentAudit = db
      .prepare('SELECT id, utilisateur_nom, action, entite, entite_id, created_at FROM journal_audit ORDER BY created_at DESC LIMIT 8')
      .all();

    const chatbotRow = db
      .prepare('SELECT valeur_json FROM parametre_site WHERE cle = ?')
      .get('chatbot_config') as { valeur_json: string } | undefined;
    const chatbotCfg: ChatbotConfig = chatbotRow
      ? (JSON.parse(chatbotRow.valeur_json) as ChatbotConfig)
      : DEFAULT_CHATBOT_CONFIG;
    const activeChatbotQas = chatbotCfg.qas.filter((q) => q.actif).length;
    const totalChatbotQas = chatbotCfg.qas.length;

    res.json({
      stats: {
        newMessages,
        totalMessages,
        publishedFamilies,
        totalFamilies,
        publishedServices,
        totalServices,
        publishedGallery,
        totalMedia,
        activeChatbotQas,
        totalChatbotQas,
        chatbotEnabled: chatbotCfg.actif,
      },
      recentMedia,
      recentMessages,
      recentAudit,
    });
  });

  // ==========================================
  // MODULE 3 : SERVICES (Familles & Sous-services)
  // ==========================================
  router.get('/admin/familles', requireAuth, (_req, res) => {
    const mediaMap = getMediaMap();
    const rows = db
      .prepare(
        `SELECT f.*, (SELECT COUNT(*) FROM sous_service s WHERE s.famille_id = f.id AND s.deleted_at IS NULL) as sous_services_count
         FROM famille_service f
         WHERE f.deleted_at IS NULL
         ORDER BY f.position ASC, f.nom ASC`,
      )
      .all() as Array<Record<string, unknown>>;

    res.json({
      familles: rows.map((f) => ({
        ...f,
        publie: f.publie === 1,
        media_couverture: f.media_couverture_id ? mediaMap.get(String(f.media_couverture_id)) ?? null : null,
      })),
    });
  });

  router.post('/admin/familles', requireAuth, (req: AuthenticatedRequest, res) => {
    const parsed = familleInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }

    const d = parsed.data;
    const slug = d.slug || slugify(d.nom);
    const conflict = db.prepare('SELECT id FROM famille_service WHERE slug = ? AND deleted_at IS NULL').get(slug);
    if (conflict) {
      res.status(409).json({ error: 'Une famille avec ce slug existe déjà.' });
      return;
    }

    const maxPos = (db.prepare('SELECT COALESCE(MAX(position), 0) as m FROM famille_service WHERE deleted_at IS NULL').get() as { m: number }).m;
    const id = crypto.randomUUID();
    const now = nowIso();
    const publie = d.publie !== undefined ? (d.publie ? 1 : 0) : 0;

    db.prepare(
      `INSERT INTO famille_service (id, slug, nom, pole, position, resume, description_longue, media_couverture_id, publie, deleted_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
    ).run(id, slug, d.nom, d.pole, d.position ?? maxPos + 1, d.resume, d.description_longue, d.media_couverture_id ?? null, publie, now, now);

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'famille_service',
      entiteId: id,
      details: { nom: d.nom, slug },
    });

    res.status(201).json({ id, slug });
  });

  router.patch('/admin/familles/reorder', requireAuth, (req: AuthenticatedRequest, res) => {
    const ids = Array.isArray(req.body?.ids) ? (req.body.ids as string[]) : null;
    if (!ids || ids.length === 0) {
      res.status(400).json({ error: 'Liste ordonnée requise.' });
      return;
    }
    const stmt = db.prepare('UPDATE famille_service SET position = ?, updated_at = ? WHERE id = ?');
    const now = nowIso();
    ids.forEach((id, idx) => stmt.run(idx + 1, now, id));

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'famille_service',
      entiteId: 'reorder',
      details: { count: ids.length },
    });
    res.json({ success: true });
  });

  router.patch('/admin/familles/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM famille_service WHERE id = ? AND deleted_at IS NULL').get(req.params.id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Famille introuvable.' });
      return;
    }

    const parsed = familleInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }

    const d = parsed.data;
    const now = nowIso();
    const nextPublie = d.publie !== undefined ? (d.publie ? 1 : 0) : Number(existing.publie);

    db.prepare(
      `UPDATE famille_service
       SET nom = ?, slug = ?, pole = ?, position = ?, resume = ?, description_longue = ?, media_couverture_id = ?, publie = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      d.nom ?? String(existing.nom),
      d.slug ?? String(existing.slug),
      d.pole ?? String(existing.pole),
      d.position ?? Number(existing.position),
      d.resume ?? String(existing.resume),
      d.description_longue ?? String(existing.description_longue),
      d.media_couverture_id !== undefined ? d.media_couverture_id : (existing.media_couverture_id as string | null),
      nextPublie,
      now,
      String(req.params.id),
    );

    const action =
      d.publie !== undefined && d.publie !== (existing.publie === 1)
        ? d.publie
          ? 'publication'
          : 'depublication'
        : 'modification';

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action,
      entite: 'famille_service',
      entiteId: String(req.params.id),
      details: { nom: d.nom ?? existing.nom },
    });

    res.json({ success: true });
  });

  router.delete('/admin/familles/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT id, nom FROM famille_service WHERE id = ? AND deleted_at IS NULL').get(req.params.id) as
      | { id: string; nom: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Famille introuvable.' });
      return;
    }

    const countRow = db
      .prepare('SELECT COUNT(*) as c FROM sous_service WHERE famille_id = ? AND deleted_at IS NULL')
      .get(req.params.id) as { c: number };
    const guard = canDeleteFamily(countRow.c);
    if (!guard.allowed) {
      res.status(409).json({ error: guard.reason });
      return;
    }

    db.prepare('UPDATE famille_service SET deleted_at = ?, publie = 0, updated_at = ? WHERE id = ?').run(
      nowIso(),
      nowIso(),
      req.params.id,
    );

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'famille_service',
      entiteId: String(req.params.id),
      details: { nom: existing.nom },
    });

    res.json({ success: true });
  });

  router.get('/admin/sous-services', requireAuth, (req, res) => {
    const mediaMap = getMediaMap();
    const familleId = typeof req.query.famille_id === 'string' ? req.query.famille_id : '';
    const rows = (
      familleId
        ? db
            .prepare(
              `SELECT s.*, f.nom as famille_nom, f.slug as famille_slug
               FROM sous_service s
               JOIN famille_service f ON f.id = s.famille_id
               WHERE s.deleted_at IS NULL AND s.famille_id = ?
               ORDER BY s.position ASC, s.nom ASC`,
            )
            .all(familleId)
        : db
            .prepare(
              `SELECT s.*, f.nom as famille_nom, f.slug as famille_slug
               FROM sous_service s
               JOIN famille_service f ON f.id = s.famille_id
               WHERE s.deleted_at IS NULL
               ORDER BY f.position ASC, s.position ASC, s.nom ASC`,
            )
            .all()
    ) as Array<Record<string, unknown>>;

    res.json({
      sous_services: rows.map((s) => {
        const imageIds = JSON.parse(String(s.images_json || '[]')) as string[];
        return {
          id: s.id,
          famille_id: s.famille_id,
          famille_nom: s.famille_nom,
          famille_slug: s.famille_slug,
          slug: s.slug,
          nom: s.nom,
          description: s.description,
          options: JSON.parse(String(s.options_json || '[]')),
          usages: JSON.parse(String(s.usages_json || '[]')),
          images_ids: imageIds,
          images: imageIds.map((mid) => mediaMap.get(mid)).filter(Boolean),
          associes_ids: JSON.parse(String(s.associes_json || '[]')),
          position: s.position,
          publie: s.publie === 1,
          updated_at: s.updated_at,
        };
      }),
    });
  });

  router.post('/admin/sous-services', requireAuth, (req: AuthenticatedRequest, res) => {
    const parsed = sousServiceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const slug = d.slug || slugify(d.nom);
    const conflict = db
      .prepare('SELECT id FROM sous_service WHERE famille_id = ? AND slug = ? AND deleted_at IS NULL')
      .get(d.famille_id, slug);
    if (conflict) {
      res.status(409).json({ error: 'Un sous-service avec ce slug existe déjà dans cette famille.' });
      return;
    }

    const maxPos = (
      db
        .prepare('SELECT COALESCE(MAX(position), 0) as m FROM sous_service WHERE famille_id = ? AND deleted_at IS NULL')
        .get(d.famille_id) as { m: number }
    ).m;

    const id = crypto.randomUUID();
    const now = nowIso();
    const publie = d.publie !== undefined ? (d.publie ? 1 : 0) : 0;

    db.prepare(
      `INSERT INTO sous_service (id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position, publie, deleted_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
    ).run(
      id,
      d.famille_id,
      slug,
      d.nom,
      d.description,
      JSON.stringify(d.options),
      JSON.stringify(d.usages),
      JSON.stringify(d.images_ids),
      JSON.stringify(d.associes_ids),
      d.position ?? maxPos + 1,
      publie,
      now,
      now,
    );

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'sous_service',
      entiteId: id,
      details: { nom: d.nom, famille_id: d.famille_id },
    });

    res.status(201).json({ id, slug });
  });

  router.patch('/admin/sous-services/reorder', requireAuth, (req: AuthenticatedRequest, res) => {
    const ids = Array.isArray(req.body?.ids) ? (req.body.ids as string[]) : null;
    if (!ids || ids.length === 0) {
      res.status(400).json({ error: 'Liste ordonnée requise.' });
      return;
    }
    const stmt = db.prepare('UPDATE sous_service SET position = ?, updated_at = ? WHERE id = ?');
    const now = nowIso();
    ids.forEach((id, idx) => stmt.run(idx + 1, now, id));

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'sous_service',
      entiteId: 'reorder',
      details: { count: ids.length },
    });
    res.json({ success: true });
  });

  router.patch('/admin/sous-services/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM sous_service WHERE id = ? AND deleted_at IS NULL').get(req.params.id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Sous-service introuvable.' });
      return;
    }

    const parsed = sousServiceInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const now = nowIso();
    const nextPublie = d.publie !== undefined ? (d.publie ? 1 : 0) : Number(existing.publie);

    db.prepare(
      `UPDATE sous_service
       SET famille_id = ?, slug = ?, nom = ?, description = ?, options_json = ?, usages_json = ?, images_json = ?, associes_json = ?, position = ?, publie = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      d.famille_id ?? String(existing.famille_id),
      d.slug ?? String(existing.slug),
      d.nom ?? String(existing.nom),
      d.description ?? String(existing.description),
      d.options ? JSON.stringify(d.options) : String(existing.options_json),
      d.usages ? JSON.stringify(d.usages) : String(existing.usages_json),
      d.images_ids ? JSON.stringify(d.images_ids) : String(existing.images_json),
      d.associes_ids ? JSON.stringify(d.associes_ids) : String(existing.associes_json),
      d.position ?? Number(existing.position),
      nextPublie,
      now,
      String(req.params.id),
    );

    const action =
      d.publie !== undefined && d.publie !== (existing.publie === 1)
        ? d.publie
          ? 'publication'
          : 'depublication'
        : 'modification';

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action,
      entite: 'sous_service',
      entiteId: String(req.params.id),
      details: { nom: d.nom ?? existing.nom },
    });

    res.json({ success: true });
  });

  router.delete('/admin/sous-services/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT id, nom FROM sous_service WHERE id = ? AND deleted_at IS NULL').get(req.params.id) as
      | { id: string; nom: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Sous-service introuvable.' });
      return;
    }

    db.prepare('UPDATE sous_service SET deleted_at = ?, publie = 0, updated_at = ? WHERE id = ?').run(
      nowIso(),
      nowIso(),
      req.params.id,
    );

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'sous_service',
      entiteId: String(req.params.id),
      details: { nom: existing.nom },
    });

    res.json({ success: true });
  });

  // ==========================================
  // MODULE 4 : GALERIE & ALBUMS
  // ==========================================
  router.get('/admin/albums', requireAuth, (_req, res) => {
    const albums = db
      .prepare(
        `SELECT a.*, f.nom as famille_nom,
          (SELECT COUNT(*) FROM item_galerie i WHERE i.album_id = a.id AND i.deleted_at IS NULL) as items_count
         FROM album_galerie a
         LEFT JOIN famille_service f ON f.id = a.famille_id
         WHERE a.deleted_at IS NULL
         ORDER BY a.position ASC, a.nom ASC`,
      )
      .all() as Array<Record<string, unknown>>;

    res.json({
      albums: albums.map((a) => ({ ...a, publie: a.publie === 1 })),
    });
  });

  router.post('/admin/albums', requireAuth, (req: AuthenticatedRequest, res) => {
    const parsed = albumInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const slug = d.slug || slugify(d.nom);
    const id = crypto.randomUUID();
    const now = nowIso();
    const maxPos = (db.prepare('SELECT COALESCE(MAX(position), 0) as m FROM album_galerie WHERE deleted_at IS NULL').get() as { m: number }).m;
    const publie = d.publie !== undefined ? (d.publie ? 1 : 0) : 0;

    db.prepare(
      `INSERT INTO album_galerie (id, slug, nom, famille_id, position, publie, deleted_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
    ).run(id, slug, d.nom, d.famille_id ?? null, d.position ?? maxPos + 1, publie, now, now);

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'album_galerie',
      entiteId: id,
      details: { nom: d.nom },
    });

    res.status(201).json({ id, slug });
  });

  router.patch('/admin/albums/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM album_galerie WHERE id = ? AND deleted_at IS NULL').get(req.params.id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Album introuvable.' });
      return;
    }
    const parsed = albumInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const nextPublie = d.publie !== undefined ? (d.publie ? 1 : 0) : Number(existing.publie);
    db.prepare(
      `UPDATE album_galerie SET nom = ?, slug = ?, famille_id = ?, position = ?, publie = ?, updated_at = ? WHERE id = ?`,
    ).run(
      d.nom ?? String(existing.nom),
      d.slug ?? String(existing.slug),
      d.famille_id !== undefined ? d.famille_id : (existing.famille_id as string | null),
      d.position ?? Number(existing.position),
      nextPublie,
      nowIso(),
      String(req.params.id),
    );

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: d.publie !== undefined && d.publie !== (existing.publie === 1) ? (d.publie ? 'publication' : 'depublication') : 'modification',
      entite: 'album_galerie',
      entiteId: String(req.params.id),
      details: { nom: d.nom ?? existing.nom },
    });

    res.json({ success: true });
  });

  router.delete('/admin/albums/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT id, nom FROM album_galerie WHERE id = ? AND deleted_at IS NULL').get(req.params.id) as
      | { id: string; nom: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Album introuvable.' });
      return;
    }
    const count = (db.prepare('SELECT COUNT(*) as c FROM item_galerie WHERE album_id = ? AND deleted_at IS NULL').get(req.params.id) as { c: number }).c;
    if (count > 0) {
      res.status(409).json({ error: `Suppression refusée : cet album contient encore ${count} visuel(s).` });
      return;
    }
    db.prepare('UPDATE album_galerie SET deleted_at = ?, publie = 0, updated_at = ? WHERE id = ?').run(nowIso(), nowIso(), req.params.id);
    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'album_galerie',
      entiteId: String(req.params.id),
      details: { nom: existing.nom },
    });
    res.json({ success: true });
  });

  router.get('/admin/galerie', requireAuth, (_req, res) => {
    const mediaMap = getMediaMap();
    const items = db
      .prepare(
        `SELECT i.*, f.nom as famille_nom, a.nom as album_nom
         FROM item_galerie i
         LEFT JOIN famille_service f ON f.id = i.famille_id
         LEFT JOIN album_galerie a ON a.id = i.album_id
         WHERE i.deleted_at IS NULL
         ORDER BY i.position ASC, i.created_at DESC`,
      )
      .all() as Array<Record<string, unknown>>;

    res.json({
      items: items.map((i) => ({
        ...i,
        publie: i.publie === 1,
        media: mediaMap.get(String(i.media_id)) ?? null,
      })),
    });
  });

  router.post('/admin/galerie', requireAuth, (req: AuthenticatedRequest, res) => {
    const parsed = itemGalerieInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const id = crypto.randomUUID();
    const now = nowIso();
    const maxPos = (db.prepare('SELECT COALESCE(MAX(position), 0) as m FROM item_galerie WHERE deleted_at IS NULL').get() as { m: number }).m;
    const publie = d.publie !== undefined ? (d.publie ? 1 : 0) : 0;

    db.prepare(
      `INSERT INTO item_galerie (id, album_id, famille_id, media_id, titre, legende, position, publie, deleted_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
    ).run(id, d.album_id ?? null, d.famille_id ?? null, d.media_id, d.titre, d.legende, d.position ?? maxPos + 1, publie, now, now);

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'item_galerie',
      entiteId: id,
      details: { titre: d.titre },
    });

    res.status(201).json({ id });
  });

  router.patch('/admin/galerie/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM item_galerie WHERE id = ? AND deleted_at IS NULL').get(req.params.id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Élément introuvable.' });
      return;
    }
    const parsed = itemGalerieInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const nextPublie = d.publie !== undefined ? (d.publie ? 1 : 0) : Number(existing.publie);
    db.prepare(
      `UPDATE item_galerie SET album_id = ?, famille_id = ?, media_id = ?, titre = ?, legende = ?, position = ?, publie = ?, updated_at = ? WHERE id = ?`,
    ).run(
      d.album_id !== undefined ? d.album_id : (existing.album_id as string | null),
      d.famille_id !== undefined ? d.famille_id : (existing.famille_id as string | null),
      d.media_id ?? String(existing.media_id),
      d.titre ?? String(existing.titre),
      d.legende ?? String(existing.legende),
      d.position ?? Number(existing.position),
      nextPublie,
      nowIso(),
      String(req.params.id),
    );

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: d.publie !== undefined && d.publie !== (existing.publie === 1) ? (d.publie ? 'publication' : 'depublication') : 'modification',
      entite: 'item_galerie',
      entiteId: String(req.params.id),
      details: { titre: d.titre ?? existing.titre },
    });

    res.json({ success: true });
  });

  router.delete('/admin/galerie/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT id, titre FROM item_galerie WHERE id = ? AND deleted_at IS NULL').get(req.params.id) as
      | { id: string; titre: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Élément introuvable.' });
      return;
    }
    db.prepare('UPDATE item_galerie SET deleted_at = ?, publie = 0, updated_at = ? WHERE id = ?').run(nowIso(), nowIso(), req.params.id);
    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'item_galerie',
      entiteId: String(req.params.id),
      details: { titre: existing.titre },
    });
    res.json({ success: true });
  });

  // ==========================================
  // MODULE 5 : PAGE CONTACT (Paramètres)
  // ==========================================
  router.patch('/admin/parametres', requireAuth, (req: AuthenticatedRequest, res) => {
    const parsed = contactSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Paramètres invalides.' });
      return;
    }
    db.prepare('UPDATE parametre_site SET valeur_json = ?, updated_at = ? WHERE cle = ?').run(
      JSON.stringify(parsed.data),
      nowIso(),
      'contact_info',
    );
    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'parametre_site',
      entiteId: 'contact_info',
      details: { adresse: parsed.data.adresse },
    });
    res.json({ success: true, contact: parsed.data });
  });

  router.get('/admin/vitrine', requireAuth, (_req, res) => {
    const row = db
      .prepare('SELECT valeur_json, updated_at FROM parametre_site WHERE cle = ?')
      .get('vitrine_experience') as { valeur_json: string; updated_at: string } | undefined;
    const config = row ? JSON.parse(row.valeur_json) : DEFAULT_VITRINE_EXPERIENCE;
    res.json({ config, updated_at: row?.updated_at ?? null });
  });

  router.patch('/admin/vitrine', requireAuth, (req: AuthenticatedRequest, res) => {
    const parsed = vitrineExperienceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Configuration vitrine invalide.' });
      return;
    }
    const now = nowIso();
    const exists = db.prepare('SELECT cle FROM parametre_site WHERE cle = ?').get('vitrine_experience');
    if (exists) {
      db.prepare('UPDATE parametre_site SET valeur_json = ?, updated_at = ? WHERE cle = ?').run(
        JSON.stringify(parsed.data),
        now,
        'vitrine_experience',
      );
    } else {
      db.prepare('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES (?, ?, ?)').run(
        'vitrine_experience',
        JSON.stringify(parsed.data),
        now,
      );
    }

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'parametre_site',
      entiteId: 'vitrine_experience',
      details: {
        carousels: Object.keys(parsed.data.hero_carousels).length,
        parallax: parsed.data.parallax_videos.length,
        portraitDocks: parsed.data.portrait_docks.length,
      },
    });
    res.json({ success: true, config: parsed.data });
  });

  router.get('/admin/chatbot', requireAuth, (_req, res) => {
    const row = db
      .prepare('SELECT valeur_json, updated_at FROM parametre_site WHERE cle = ?')
      .get('chatbot_config') as { valeur_json: string; updated_at: string } | undefined;
    const config: ChatbotConfig = row
      ? (JSON.parse(row.valeur_json) as ChatbotConfig)
      : DEFAULT_CHATBOT_CONFIG;
    res.json({ config, updated_at: row?.updated_at ?? null });
  });

  router.patch('/admin/chatbot', requireAuth, (req: AuthenticatedRequest, res) => {
    const parsed = chatbotConfigSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Configuration chatbot invalide.' });
      return;
    }
    const now = nowIso();
    const normalized: ChatbotConfig = {
      ...parsed.data,
      qas: parsed.data.qas.map((qa, idx) => ({
        ...qa,
        ordre: idx + 1,
      })),
    };

    const exists = db.prepare('SELECT cle FROM parametre_site WHERE cle = ?').get('chatbot_config');
    if (exists) {
      db.prepare('UPDATE parametre_site SET valeur_json = ?, updated_at = ? WHERE cle = ?').run(
        JSON.stringify(normalized),
        now,
        'chatbot_config',
      );
    } else {
      db.prepare('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES (?, ?, ?)').run(
        'chatbot_config',
        JSON.stringify(normalized),
        now,
      );
    }

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'chatbot_faq',
      entiteId: 'chatbot_config',
      details: {
        actif: normalized.actif,
        totalQas: normalized.qas.length,
        activeQas: normalized.qas.filter((q) => q.actif).length,
      },
    });
    res.json({ success: true, config: normalized, updated_at: now });
  });

  // ==========================================
  // MODULE 6 : CONTENUS ÉDITORIAUX (Pages)
  // ==========================================
  router.get('/admin/pages', requireAuth, (_req, res) => {
    const pages = db.prepare('SELECT id, slug, titre, hero_titre, hero_sous_titre, media_id, publie, updated_at FROM page ORDER BY slug ASC').all();
    res.json({ pages });
  });

  router.get('/admin/pages/:slug', requireAuth, (req, res) => {
    const mediaMap = getMediaMap();
    const page = db.prepare('SELECT * FROM page WHERE slug = ?').get(req.params.slug) as Record<string, unknown> | undefined;
    if (!page) {
      res.status(404).json({ error: 'Page introuvable.' });
      return;
    }
    res.json({
      page: {
        ...page,
        publie: page.publie === 1,
        contenu_json: JSON.parse(String(page.contenu_json || '{}')),
        media: page.media_id ? mediaMap.get(String(page.media_id)) ?? null : null,
      },
    });
  });

  router.patch('/admin/pages/:slug', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM page WHERE slug = ?').get(req.params.slug) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Page introuvable.' });
      return;
    }
    const parsed = pageUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Contenu éditorial invalide.' });
      return;
    }
    const d = parsed.data;
    db.prepare(
      `UPDATE page SET titre = ?, hero_titre = ?, hero_sous_titre = ?, contenu_json = ?, media_id = ?, publie = ?, updated_at = ? WHERE slug = ?`,
    ).run(
      d.titre,
      d.hero_titre,
      d.hero_sous_titre,
      JSON.stringify(d.contenu_json),
      d.media_id !== undefined ? d.media_id : (existing.media_id as string | null),
      d.publie !== undefined ? (d.publie ? 1 : 0) : Number(existing.publie),
      nowIso(),
      String(req.params.slug),
    );

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'page',
      entiteId: String(req.params.slug),
      details: { titre: d.titre },
    });

    res.json({ success: true });
  });

  // ==========================================
  // MODULE 7 : MESSAGERIE
  // ==========================================
  router.get('/admin/messages', requireAuth, (req, res) => {
    const statut = typeof req.query.statut === 'string' ? req.query.statut : '';
    const rows = statut && statut !== 'tous'
      ? db.prepare('SELECT * FROM message_contact WHERE statut = ? ORDER BY created_at DESC').all(statut)
      : db.prepare('SELECT * FROM message_contact ORDER BY created_at DESC').all();
    res.json({ messages: rows });
  });

  router.get('/admin/messages/export/csv', requireAuth, (req: AuthenticatedRequest, res) => {
    const rows = db.prepare('SELECT * FROM message_contact ORDER BY created_at DESC').all() as unknown as ContactMessageExportRow[];
    const csv = formatCsvMessages(rows);
    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'export',
      entite: 'message_contact',
      entiteId: 'csv',
      details: { rows: rows.length },
    });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="concam-demandes-contact.csv"');
    res.send('\uFEFF' + csv);
  });

  router.patch('/admin/messages/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM message_contact WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Message introuvable.' });
      return;
    }
    const parsed = messageUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const nextStatut = parsed.data.statut ?? String(existing.statut);
    const nextNotes = parsed.data.notes_internes !== undefined ? parsed.data.notes_internes : String(existing.notes_internes);
    db.prepare('UPDATE message_contact SET statut = ?, notes_internes = ?, updated_at = ? WHERE id = ?').run(
      nextStatut,
      nextNotes,
      nowIso(),
      req.params.id,
    );

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'message_contact',
      entiteId: String(req.params.id),
      details: { statut: nextStatut },
    });
    res.json({ success: true });
  });

  router.post('/admin/messages/:id/repondre', requireAuth, async (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM message_contact WHERE id = ?').get(req.params.id) as
      | { id: string; courriel: string; nom: string; notes_internes: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Message introuvable.' });
      return;
    }
    const parsed = messageReplySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Réponse invalide.' });
      return;
    }

    const emailResult = await dispatchTransactionalEmail({
      to: [existing.courriel],
      subject: parsed.data.sujet,
      text: parsed.data.message,
    });

    const noteLine = `[Réponse par ${req.adminUser!.nom} le ${new Date().toLocaleDateString('fr-FR')} — ${emailResult.status}]\n${parsed.data.message}`;
    const updatedNotes = existing.notes_internes ? `${existing.notes_internes}\n\n${noteLine}` : noteLine;
    db.prepare("UPDATE message_contact SET statut = 'traite', notes_internes = ?, updated_at = ? WHERE id = ?").run(
      updatedNotes,
      nowIso(),
      req.params.id,
    );

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'message_contact',
      entiteId: String(req.params.id),
      details: { event: 'reply_sent', emailStatus: emailResult.status },
    });

    res.json({ success: true, emailStatus: emailResult.status });
  });

  router.delete('/admin/messages/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT id, nom FROM message_contact WHERE id = ?').get(req.params.id) as
      | { id: string; nom: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Message introuvable.' });
      return;
    }
    db.prepare('DELETE FROM message_contact WHERE id = ?').run(req.params.id);
    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'message_contact',
      entiteId: String(req.params.id),
      details: { nom: existing.nom, rgpd: true },
    });
    res.json({ success: true });
  });

  // ==========================================
  // MODULE 8 : MÉDIATHÈQUE
  // ==========================================
  router.get('/admin/medias', requireAuth, (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const rows = db.prepare('SELECT * FROM media ORDER BY created_at DESC').all() as Array<Record<string, unknown>>;
    const filtered = q
      ? rows.filter(
          (m) =>
            String(m.nom_fichier).toLowerCase().includes(q) ||
            String(m.texte_alternatif).toLowerCase().includes(q),
        )
      : rows;
    res.json({ medias: filtered });
  });

  router.post(
    '/admin/medias',
    requireAuth,
    uploadMedia.single('file'),
    (req: AuthenticatedRequest, res) => {
      if (!req.file) {
        res.status(400).json({ error: 'Aucun fichier fourni.' });
        return;
      }

      const check = validateUploadFile(req.file.mimetype, req.file.size, 'media');
      if (!check.valid || !check.mediaType) {
        removeUploadedFileSafely(req.file.filename);
        res.status(400).json({ error: check.error ?? 'Fichier refusé.' });
        return;
      }

      const altText = typeof req.body?.texte_alternatif === 'string' ? req.body.texte_alternatif.trim() : '';
      if (altText.length < 2) {
        removeUploadedFileSafely(req.file.filename);
        res.status(400).json({ error: 'Un texte alternatif descriptif est obligatoire pour l’accessibilité.' });
        return;
      }

      const id = crypto.randomUUID();
      const now = nowIso();
      const url = `/uploads/${req.file.filename}`;
      const nomFichier = typeof req.body?.nom_fichier === 'string' && req.body.nom_fichier.trim()
        ? req.body.nom_fichier.trim()
        : req.file.originalname;

      db.prepare(
        `INSERT INTO media (id, type, url, storage_key, nom_fichier, texte_alternatif, largeur, hauteur, poids, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?)`,
      ).run(id, check.mediaType, url, req.file.filename, nomFichier, altText, req.file.size, now, now);

      logAudit({
        utilisateurId: req.adminUser!.sub,
        utilisateurNom: req.adminUser!.nom,
        action: 'creation',
        entite: 'media',
        entiteId: id,
        details: { nom_fichier: nomFichier, type: check.mediaType, poids: req.file.size },
      });

      res.status(201).json({
        media: {
          id,
          type: check.mediaType,
          url,
          nom_fichier: nomFichier,
          texte_alternatif: altText,
          poids: req.file.size,
          created_at: now,
        },
      });
    },
  );

  router.patch('/admin/medias/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Média introuvable.' });
      return;
    }
    const parsed = mediaUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const nextNom = parsed.data.nom_fichier ?? String(existing.nom_fichier);
    const nextAlt = parsed.data.texte_alternatif ?? String(existing.texte_alternatif);
    db.prepare('UPDATE media SET nom_fichier = ?, texte_alternatif = ?, updated_at = ? WHERE id = ?').run(
      nextNom,
      nextAlt,
      nowIso(),
      req.params.id,
    );

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'media',
      entiteId: String(req.params.id),
      details: { nom_fichier: nextNom },
    });

    res.json({ success: true });
  });

  router.delete('/admin/medias/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const existing = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id) as
      | { id: string; storage_key: string; nom_fichier: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Média introuvable.' });
      return;
    }

    const familyCoverIds = (
      db
        .prepare('SELECT media_couverture_id FROM famille_service WHERE deleted_at IS NULL AND media_couverture_id IS NOT NULL')
        .all() as Array<{ media_couverture_id: string }>
    ).map((r) => r.media_couverture_id);

    const subImageArrays = db
      .prepare('SELECT images_json FROM sous_service WHERE deleted_at IS NULL')
      .all() as Array<{ images_json: string }>;
    const subServiceImageIds = subImageArrays.flatMap((r) => JSON.parse(r.images_json || '[]') as string[]);

    const galleryMediaIds = (
      db.prepare('SELECT media_id FROM item_galerie WHERE deleted_at IS NULL').all() as Array<{ media_id: string }>
    ).map((r) => r.media_id);

    const pageMediaIds = (
      db.prepare('SELECT media_id FROM page WHERE media_id IS NOT NULL').all() as Array<{ media_id: string }>
    ).map((r) => r.media_id);

    const vitrineRow = db
      .prepare('SELECT valeur_json FROM parametre_site WHERE cle = ?')
      .get('vitrine_experience') as { valeur_json: string } | undefined;
    const vitrineMediaIds: string[] = [];
    if (vitrineRow) {
      const cfg = JSON.parse(vitrineRow.valeur_json) as VitrineExperienceConfig;
      for (const hc of Object.values(cfg.hero_carousels ?? {})) {
        vitrineMediaIds.push(...(hc.media_ids ?? []));
      }
      for (const px of cfg.parallax_videos ?? []) {
        if (px.media_id) vitrineMediaIds.push(px.media_id);
      }
      for (const dock of cfg.portrait_docks ?? []) {
        for (const v of dock.videos ?? []) {
          if (v.media_id) vitrineMediaIds.push(v.media_id);
        }
      }
    }

    const guard = canDeleteMedia(String(req.params.id), {
      familyCoverIds,
      subServiceImageIds,
      galleryMediaIds,
      pageMediaIds,
      vitrineMediaIds,
    });
    if (!guard.allowed) {
      res.status(409).json({ error: guard.reason });
      return;
    }

    db.prepare('DELETE FROM media WHERE id = ?').run(req.params.id);
    if (!existing.storage_key.startsWith('seed/')) {
      removeUploadedFileSafely(existing.storage_key);
    }

    logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'media',
      entiteId: String(req.params.id),
      details: { nom_fichier: existing.nom_fichier },
    });

    res.json({ success: true });
  });

  // ==========================================
  // MODULE 9 : JOURNAL D'AUDIT
  // ==========================================
  router.get('/admin/journal', requireAuth, (req, res) => {
    const entite = typeof req.query.entite === 'string' ? req.query.entite : '';
    const date = typeof req.query.date === 'string' ? req.query.date : '';
    let rows = db.prepare('SELECT * FROM journal_audit ORDER BY created_at DESC LIMIT 250').all() as Array<
      Record<string, unknown>
    >;
    if (entite && entite !== 'toutes') {
      rows = rows.filter((r) => r.entite === entite);
    }
    if (date) {
      rows = rows.filter((r) => String(r.created_at).startsWith(date));
    }
    res.json({
      entries: rows.map((r) => ({
        ...r,
        details: JSON.parse(String(r.details_json || '{}')),
      })),
    });
  });

  return router;
}
