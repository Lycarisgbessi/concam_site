import crypto from 'node:crypto';
import { argon2id, argon2Verify } from 'hash-wasm';
import { SignJWT, jwtVerify } from 'jose';
import type { Request, Response, NextFunction } from 'express';
import { db, nowIso } from './db';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getJwtSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET?.trim() || EPHEMERAL_SECRET;
  return new TextEncoder().encode(secret);
}

export const SESSION_COOKIE_NAME = 'concam_admin_session';
export const INACTIVITY_TTL_SECONDS = 8 * 60 * 60; // 8 hours per Cahier des charges §7.6

export interface SessionPayload {
  sub: string;
  email: string;
  nom: string;
  role: 'admin' | 'editeur';
  lastActivity: number;
}

export interface AuthenticatedRequest extends Request {
  adminUser?: SessionPayload;
}

export async function hashPasswordArgon2id(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  return argon2id({
    password,
    salt,
    parallelism: 1,
    iterations: 3,
    memorySize: 65536,
    hashLength: 32,
    outputType: 'encoded',
  });
}

export async function verifyPasswordArgon2id(password: string, encodedHash: string): Promise<boolean> {
  try {
    return await argon2Verify({ password, hash: encodedHash });
  } catch {
    return false;
  }
}

export async function signSessionToken(payload: Omit<SessionPayload, 'lastActivity'>): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  return new SignJWT({
    email: payload.email,
    nom: payload.nom,
    role: payload.role,
    lastActivity: Date.now(),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt(nowSec)
    .setExpirationTime(nowSec + INACTIVITY_TTL_SECONDS)
    .sign(getJwtSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ['HS256'],
    });
    if (
      typeof payload.sub !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.nom !== 'string' ||
      (payload.role !== 'admin' && payload.role !== 'editeur') ||
      typeof payload.lastActivity !== 'number'
    ) {
      return null;
    }
    const elapsedMs = Date.now() - payload.lastActivity;
    if (elapsedMs > INACTIVITY_TTL_SECONDS * 1000) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      nom: payload.nom,
      role: payload.role,
      lastActivity: payload.lastActivity,
    };
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

export function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${INACTIVITY_TTL_SECONDS}`,
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  let token: string | undefined;
  let usedCookie = false;

  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    token = cookies[SESSION_COOKIE_NAME];
    usedCookie = Boolean(token);
  }

  if (!token) {
    res.status(401).json({ error: 'Authentification requise.' });
    return;
  }

  // CSRF check on cookie-authenticated mutations
  if (usedCookie && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin;
    const expectedHost = (req.headers['x-forwarded-host'] as string) || req.headers.host;
    const hasCustomHeader = req.headers['x-requested-with'] === 'XMLHttpRequest';
    if (origin && expectedHost) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== expectedHost && !hasCustomHeader) {
          res.status(403).json({ error: 'Requête refusée (vérification CSRF).' });
          return;
        }
      } catch {
        if (!hasCustomHeader) {
          res.status(403).json({ error: 'Origine invalide.' });
          return;
        }
      }
    } else if (!hasCustomHeader) {
      res.status(403).json({ error: 'En-tête de sécurité manquant.' });
      return;
    }
  }

  const session = await verifySessionToken(token);
  if (!session) {
    clearSessionCookie(req, res);
    res.status(401).json({ error: 'Session expirée ou invalide. Veuillez vous reconnecter.' });
    return;
  }

  const dbUser = db
    .prepare('SELECT id, email, nom, role, actif FROM users WHERE id = ?')
    .get(session.sub) as
    | { id: string; email: string; nom: string; role: 'admin' | 'editeur'; actif: number }
    | undefined;

  if (!dbUser || dbUser.actif !== 1) {
    clearSessionCookie(req, res);
    res.status(401).json({ error: 'Compte désactivé ou introuvable.' });
    return;
  }

  req.adminUser = {
    sub: dbUser.id,
    email: dbUser.email,
    nom: dbUser.nom,
    role: dbUser.role,
    lastActivity: Date.now(),
  };

  // Sliding 8-hour inactivity refresh if older than 5 minutes
  if (Date.now() - session.lastActivity > 5 * 60 * 1000) {
    const refreshed = await signSessionToken({
      sub: dbUser.id,
      email: dbUser.email,
      nom: dbUser.nom,
      role: dbUser.role,
    });
    setSessionCookie(req, res, refreshed);
  }

  next();
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!req.adminUser) {
    res.status(401).json({ error: 'Authentification requise.' });
    return;
  }
  if (req.adminUser.role !== 'admin') {
    res.status(403).json({ error: 'Accès réservé aux administrateurs.' });
    return;
  }
  next();
}

export function logAudit(params: {
  utilisateurId: string | null;
  utilisateurNom: string;
  action: 'creation' | 'modification' | 'suppression' | 'publication' | 'depublication' | 'connexion' | 'export';
  entite: string;
  entiteId: string;
  details?: Record<string, unknown>;
}): void {
  db.prepare(
    `INSERT INTO journal_audit (id, utilisateur_id, utilisateur_nom, action, entite, entite_id, details_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    crypto.randomUUID(),
    params.utilisateurId,
    params.utilisateurNom,
    params.action,
    params.entite,
    params.entiteId,
    JSON.stringify(params.details ?? {}),
    nowIso(),
  );
}

export async function dispatchTransactionalEmail(payload: {
  to: string[];
  subject: string;
  text: string;
}): Promise<{ status: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { status: 'journalise (service email non configure)' };
  }
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Agence CONCAM <noreply@concam.com>',
        to: payload.to,
        subject: payload.subject,
        text: payload.text,
      }),
    });
    if (!resp.ok) {
      return { status: `echec_envoi (${resp.status})` };
    }
    return { status: 'envoye' };
  } catch {
    return { status: 'echec_reseau' };
  }
}

export const loginRateBucket = new Map<string, number[]>();
export const contactRateBucket = new Map<string, number[]>();
