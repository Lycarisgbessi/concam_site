import crypto from 'node:crypto';
import { db, nowIso } from './db';
import {
  SEED_MEDIA,
  SEED_FAMILIES,
  SEED_SUB_SERVICES,
  OFFICIAL_CONTACT_SETTINGS,
  SEED_PAGES,
  DEFAULT_VITRINE_EXPERIENCE,
  DEFAULT_CHATBOT_CONFIG,
} from './seedData';
import { hashPasswordArgon2id } from './security';

export async function runSeed(): Promise<void> {
  const now = nowIso();

  // 1. Seed Media (idempotent per record so existing DBs pick up new seeded videos)
  const upsertMedia = db.prepare(
    `INSERT OR IGNORE INTO media (id, type, url, storage_key, nom_fichier, texte_alternatif, largeur, hauteur, poids, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  for (const m of SEED_MEDIA) {
    upsertMedia.run(
      m.id,
      m.type,
      m.url,
      m.storage_key,
      m.nom_fichier,
      m.texte_alternatif,
      m.largeur,
      m.hauteur,
      m.poids,
      now,
      now,
    );
  }
  db.prepare('UPDATE media SET url = ?, storage_key = ? WHERE id = ?').run(
    SEED_MEDIA[0].url,
    SEED_MEDIA[0].storage_key,
    SEED_MEDIA[0].id,
  );

  // 2. Seed 7 Families
  const familyCount = (db.prepare('SELECT COUNT(*) as c FROM famille_service').get() as { c: number }).c;
  const familyIdBySlug = new Map<string, string>();
  if (familyCount === 0) {
    const insertFam = db.prepare(
      `INSERT INTO famille_service (id, slug, nom, pole, position, resume, description_longue, media_couverture_id, publie, deleted_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NULL, ?, ?)`,
    );
    for (const f of SEED_FAMILIES) {
      insertFam.run(
        f.id,
        f.slug,
        f.nom,
        f.pole,
        f.position,
        f.resume,
        f.description_longue,
        f.media_couverture_id,
        now,
        now,
      );
      familyIdBySlug.set(f.slug, f.id);
    }
  } else {
    const rows = db.prepare('SELECT id, slug FROM famille_service').all() as Array<{ id: string; slug: string }>;
    for (const r of rows) {
      familyIdBySlug.set(r.slug, r.id);
    }
  }

  // 3. Seed 68 Sub-Services
  const subCount = (db.prepare('SELECT COUNT(*) as c FROM sous_service').get() as { c: number }).c;
  if (subCount === 0) {
    const insertSub = db.prepare(
      `INSERT INTO sous_service (id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position, publie, deleted_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NULL, ?, ?)`,
    );

    const familyMediaMap = new Map<string, string>(
      SEED_FAMILIES.map((f) => [f.slug, f.media_couverture_id]),
    );

    const createdByFam = new Map<string, string[]>();
    const subRows: Array<{
      id: string;
      famille_id: string;
      familleSlug: string;
      slug: string;
      nom: string;
      description: string;
      options_json: string;
      usages_json: string;
      images_json: string;
      position: number;
    }> = [];

    const posCounter = new Map<string, number>();
    for (const s of SEED_SUB_SERVICES) {
      const famId = familyIdBySlug.get(s.familleSlug);
      if (!famId) continue;
      const pos = (posCounter.get(s.familleSlug) ?? 0) + 1;
      posCounter.set(s.familleSlug, pos);

      const id = crypto.randomUUID();
      const coverId = familyMediaMap.get(s.familleSlug) ?? SEED_MEDIA[0].id;
      const secondaryId =
        s.familleSlug === 'objets-publicitaires'
          ? SEED_MEDIA[1].id
          : s.familleSlug === 'salon-et-evenementiel'
            ? SEED_MEDIA[2].id
            : SEED_MEDIA[0].id;

      subRows.push({
        id,
        famille_id: famId,
        familleSlug: s.familleSlug,
        slug: s.slug,
        nom: s.nom,
        description: s.description,
        options_json: JSON.stringify(s.options),
        usages_json: JSON.stringify(s.usages),
        images_json: JSON.stringify([coverId, secondaryId]),
        position: pos,
      });

      const arr = createdByFam.get(s.familleSlug) ?? [];
      arr.push(id);
      createdByFam.set(s.familleSlug, arr);
    }

    for (const row of subRows) {
      const peers = (createdByFam.get(row.familleSlug) ?? []).filter((pid) => pid !== row.id);
      const associes = peers.slice(0, 3);
      insertSub.run(
        row.id,
        row.famille_id,
        row.slug,
        row.nom,
        row.description,
        row.options_json,
        row.usages_json,
        row.images_json,
        JSON.stringify(associes),
        row.position,
        now,
        now,
      );
    }
  }

  // 4. Seed Gallery Albums & Items
  const albumCount = (db.prepare('SELECT COUNT(*) as c FROM album_galerie').get() as { c: number }).c;
  if (albumCount === 0) {
    const insertAlbum = db.prepare(
      `INSERT INTO album_galerie (id, slug, nom, famille_id, position, publie, deleted_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 1, NULL, ?, ?)`,
    );
    const insertItem = db.prepare(
      `INSERT INTO item_galerie (id, album_id, famille_id, media_id, titre, legende, position, publie, deleted_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, NULL, ?, ?)`,
    );

    const galleryShowcases: Array<{
      familleSlug: string;
      albumNom: string;
      items: Array<{ mediaId: string; titre: string; legende: string }>;
    }> = [
      {
        familleSlug: 'objets-publicitaires',
        albumNom: 'Campagnes Objets & Textiles Corporate',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111103',
            titre: 'Pack bienvenue collaborateurs — Conakry',
            legende: 'Coffret rouge sur mesure avec polo brodé, mug céramique, sac tote et clé USB gravée.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111102',
            titre: 'Coffret direction & papeterie exécutive',
            legende: 'Carnets rigides bordeaux, stylos gravés et clés USB personnalisées pour séminaire.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111103',
            titre: 'Textiles et sacs événementiels institutionnels',
            legende: 'Production série coton lourd avec marquage bicolore haute tenue.',
          },
        ],
      },
      {
        familleSlug: 'decoration-numerique',
        albumNom: 'Habillage d’Espaces & Studio',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111101',
            titre: 'Habillage mural géométrique & open-space',
            legende: 'Découpe vinyle architectural rouge CONCAM et panneaux acoustiques imprimés.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111105',
            titre: 'Vitrophanie et lettrage vitrine d’accueil',
            legende: 'Film dépoli sur cloisons vitrées et lettrage découpé haute précision.',
          },
        ],
      },
      {
        familleSlug: 'salon-et-evenementiel',
        albumNom: 'Forums Économiques & Stands',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111104',
            titre: 'Stand modulaire salon professionnel — Kaloum',
            legende: 'Mur d’image rétroéclairé, comptoir d’accueil et roll-ups coordonnés.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111101',
            titre: 'Espace presse et conférences institutionnelles',
            legende: 'Déploiement photocall anti-reflet, badges nominatifs et kits participants.',
          },
        ],
      },
      {
        familleSlug: 'presentoirs-et-affichage',
        albumNom: 'Roll-ups & Affichages Grand Format',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111104',
            titre: 'Série de roll-ups institutionnels 85x200 cm',
            legende: 'Impression quadri sur toile anti-curling avec structure aluminium lestée.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111101',
            titre: 'Panneau d’affichage rétroéclairé grand format',
            legende: 'Caisson LED homogène pour hall d’exposition et showroom.',
          },
        ],
      },
      {
        familleSlug: 'signaletique-entreprise',
        albumNom: 'Enseignes LED & Totems de Direction',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111105',
            titre: 'Enseigne 3D rétroéclairée & totem d’entrée',
            legende: 'Lettres boîtiers aluminium et totem directionnel multi-niveaux en hall vitré.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111101',
            titre: 'Signalétique intérieure & plaques de portes',
            legende: 'Fléchage directionnel cohérent sur l’ensemble des étages de bureaux.',
          },
        ],
      },
      {
        familleSlug: 'impression-papier',
        albumNom: 'Papeterie Prestige & Éditions Offset',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111102',
            titre: 'Identité papeterie : cartes, chemises et carnets',
            legende: 'Pelliculage soft-touch mat, gaufrage et reliure soignée pour dirigeants.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111104',
            titre: 'Brochures institutionnelles dos carré collé',
            legende: 'Impression offset quadri avec couverture 350 g pelliculée.',
          },
        ],
      },
      {
        familleSlug: 'presse-et-medias',
        albumNom: 'Magazine Réussite & Édition',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111106',
            titre: 'Magazine Réussite — Dossier Leadership & Entrepreneuriat',
            legende: 'Couverture et cahier spécial consacrés aux entrepreneurs et bâtisseurs guinéens.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111102',
            titre: 'Rapports annuels et bulletins institutionnels',
            legende: 'Mise en page journalistique et impression haute définition.',
          },
        ],
      },
    ];

    let albumPos = 1;
    let itemPos = 1;
    for (const g of galleryShowcases) {
      const famId = familyIdBySlug.get(g.familleSlug) ?? null;
      const albumId = crypto.randomUUID();
      insertAlbum.run(
        albumId,
        `album-${g.familleSlug}`,
        g.albumNom,
        famId,
        albumPos++,
        now,
        now,
      );
      for (const it of g.items) {
        insertItem.run(
          crypto.randomUUID(),
          albumId,
          famId,
          it.mediaId,
          it.titre,
          it.legende,
          itemPos++,
          now,
          now,
        );
      }
    }
  }

  // 5. Seed Pages
  const pageCount = (db.prepare('SELECT COUNT(*) as c FROM page').get() as { c: number }).c;
  if (pageCount === 0) {
    const insertPage = db.prepare(
      `INSERT INTO page (id, slug, titre, hero_titre, hero_sous_titre, contenu_json, media_id, publie, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    );
    for (const p of SEED_PAGES) {
      insertPage.run(
        crypto.randomUUID(),
        p.slug,
        p.titre,
        p.hero_titre,
        p.hero_sous_titre,
        JSON.stringify(p.contenu_json),
        p.media_id,
        now,
        now,
      );
    }
  }

  // 6. Seed Official Site Parameters & Vitrine Experience Config
  const paramExists = db.prepare('SELECT cle FROM parametre_site WHERE cle = ?').get('contact_info');
  if (!paramExists) {
    db.prepare('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES (?, ?, ?)').run(
      'contact_info',
      JSON.stringify(OFFICIAL_CONTACT_SETTINGS),
      now,
    );
  }
  const vitrineExists = db.prepare('SELECT cle FROM parametre_site WHERE cle = ?').get('vitrine_experience');
  if (!vitrineExists) {
    db.prepare('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES (?, ?, ?)').run(
      'vitrine_experience',
      JSON.stringify(DEFAULT_VITRINE_EXPERIENCE),
      now,
    );
  }
  const chatbotExists = db.prepare('SELECT cle FROM parametre_site WHERE cle = ?').get('chatbot_config');
  if (!chatbotExists) {
    db.prepare('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES (?, ?, ?)').run(
      'chatbot_config',
      JSON.stringify(DEFAULT_CHATBOT_CONFIG),
      now,
    );
  }

  // 7. Optional ENV bootstrap admin (only if explicitly configured via env vars)
  const envEmail = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim();
  const envPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim();
  if (envEmail && envPassword && envPassword.length >= 12) {
    const userCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
    if (userCount === 0) {
      const hash = await hashPasswordArgon2id(envPassword);
      db.prepare(
        `INSERT INTO users (id, email, password_hash, nom, role, actif, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'admin', 1, ?, ?)`,
      ).run(crypto.randomUUID(), envEmail.toLowerCase(), hash, 'Administrateur CONCAM', now, now);
    }
  }
}
