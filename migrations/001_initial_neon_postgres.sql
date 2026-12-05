-- Migration 001 : Schéma PostgreSQL Neon — Agence CONCAM (Tableau 10 du Cahier des Charges)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nom TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'editeur')),
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('image', 'video')),
  url TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  nom_fichier TEXT NOT NULL,
  texte_alternatif TEXT NOT NULL,
  largeur INTEGER,
  hauteur INTEGER,
  poids INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS famille_service (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  nom TEXT NOT NULL,
  pole TEXT NOT NULL CHECK (pole IN ('Création et Design', 'Marquage et Impression')),
  position INTEGER NOT NULL DEFAULT 0,
  resume TEXT NOT NULL,
  description_longue TEXT NOT NULL,
  media_couverture_id UUID REFERENCES media(id) ON DELETE RESTRICT,
  publie BOOLEAN NOT NULL DEFAULT TRUE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sous_service (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  famille_id UUID NOT NULL REFERENCES famille_service(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL,
  nom TEXT NOT NULL,
  description TEXT NOT NULL,
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  usages_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  images_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  associes_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  position INTEGER NOT NULL DEFAULT 0,
  publie BOOLEAN NOT NULL DEFAULT TRUE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (famille_id, slug)
);

CREATE TABLE IF NOT EXISTS album_galerie (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  nom TEXT NOT NULL,
  famille_id UUID REFERENCES famille_service(id) ON DELETE SET NULL,
  position INTEGER NOT NULL DEFAULT 0,
  publie BOOLEAN NOT NULL DEFAULT TRUE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS item_galerie (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID REFERENCES album_galerie(id) ON DELETE SET NULL,
  famille_id UUID REFERENCES famille_service(id) ON DELETE SET NULL,
  media_id UUID NOT NULL REFERENCES media(id) ON DELETE RESTRICT,
  titre TEXT NOT NULL,
  legende TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  publie BOOLEAN NOT NULL DEFAULT TRUE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS message_contact (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  organisation TEXT DEFAULT '',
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS page (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  titre TEXT NOT NULL,
  hero_titre TEXT NOT NULL,
  hero_sous_titre TEXT NOT NULL,
  contenu_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  media_id UUID REFERENCES media(id) ON DELETE RESTRICT,
  publie BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS parametre_site (
  cle TEXT PRIMARY KEY,
  valeur_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS journal_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  utilisateur_id UUID REFERENCES users(id) ON DELETE SET NULL,
  utilisateur_nom TEXT NOT NULL,
  action TEXT NOT NULL,
  entite TEXT NOT NULL,
  entite_id TEXT NOT NULL,
  details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
