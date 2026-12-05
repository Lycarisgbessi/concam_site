import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'concam.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      nom TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'editeur')),
      actif INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK (type IN ('image', 'video')),
      url TEXT NOT NULL,
      storage_key TEXT NOT NULL,
      nom_fichier TEXT NOT NULL,
      texte_alternatif TEXT NOT NULL,
      largeur INTEGER,
      hauteur INTEGER,
      poids INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS famille_service (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      nom TEXT NOT NULL,
      pole TEXT NOT NULL CHECK (pole IN ('Création et Design', 'Marquage et Impression')),
      position INTEGER NOT NULL DEFAULT 0,
      resume TEXT NOT NULL,
      description_longue TEXT NOT NULL,
      media_couverture_id TEXT REFERENCES media(id) ON DELETE RESTRICT,
      publie INTEGER NOT NULL DEFAULT 1,
      deleted_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sous_service (
      id TEXT PRIMARY KEY,
      famille_id TEXT NOT NULL REFERENCES famille_service(id) ON DELETE RESTRICT,
      slug TEXT NOT NULL,
      nom TEXT NOT NULL,
      description TEXT NOT NULL,
      options_json TEXT NOT NULL DEFAULT '[]',
      usages_json TEXT NOT NULL DEFAULT '[]',
      images_json TEXT NOT NULL DEFAULT '[]',
      associes_json TEXT NOT NULL DEFAULT '[]',
      position INTEGER NOT NULL DEFAULT 0,
      publie INTEGER NOT NULL DEFAULT 1,
      deleted_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE (famille_id, slug)
    );

    CREATE TABLE IF NOT EXISTS album_galerie (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      nom TEXT NOT NULL,
      famille_id TEXT REFERENCES famille_service(id) ON DELETE SET NULL,
      position INTEGER NOT NULL DEFAULT 0,
      publie INTEGER NOT NULL DEFAULT 1,
      deleted_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS item_galerie (
      id TEXT PRIMARY KEY,
      album_id TEXT REFERENCES album_galerie(id) ON DELETE SET NULL,
      famille_id TEXT REFERENCES famille_service(id) ON DELETE SET NULL,
      media_id TEXT NOT NULL REFERENCES media(id) ON DELETE RESTRICT,
      titre TEXT NOT NULL,
      legende TEXT NOT NULL DEFAULT '',
      position INTEGER NOT NULL DEFAULT 0,
      publie INTEGER NOT NULL DEFAULT 1,
      deleted_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS message_contact (
      id TEXT PRIMARY KEY,
      nom TEXT NOT NULL,
      organisation TEXT NOT NULL DEFAULT '',
      courriel TEXT NOT NULL,
      telephone TEXT NOT NULL,
      famille_service TEXT NOT NULL,
      sujet TEXT NOT NULL,
      corps TEXT NOT NULL,
      piece_jointe_url TEXT,
      piece_jointe_nom TEXT,
      statut TEXT NOT NULL DEFAULT 'nouveau' CHECK (statut IN ('nouveau', 'lu', 'traite', 'archive')),
      notes_internes TEXT NOT NULL DEFAULT '',
      email_notif_statut TEXT NOT NULL DEFAULT 'journalise',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS page (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      titre TEXT NOT NULL,
      hero_titre TEXT NOT NULL,
      hero_sous_titre TEXT NOT NULL,
      contenu_json TEXT NOT NULL DEFAULT '{}',
      media_id TEXT REFERENCES media(id) ON DELETE RESTRICT,
      publie INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS parametre_site (
      cle TEXT PRIMARY KEY,
      valeur_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS journal_audit (
      id TEXT PRIMARY KEY,
      utilisateur_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      utilisateur_nom TEXT NOT NULL,
      action TEXT NOT NULL,
      entite TEXT NOT NULL,
      entite_id TEXT NOT NULL,
      details_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );
  `);
}

export function nowIso(): string {
  return new Date().toISOString();
}
