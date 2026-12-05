import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, KeyRound, ArrowLeft } from 'lucide-react';
import { apiFetch, setAdminBearerToken } from '../../lib/api';
import { ConcamLogo } from '../../components/ConcamMotifs';
import type { AdminUser } from '../../types';

export function AdminAuthPanel({
  needsSetup,
  requiresPasscode,
  onSuccess,
}: {
  needsSetup: boolean;
  requiresPasscode: boolean;
  onSuccess: (user: AdminUser) => void;
}) {
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bootstrapPasscode, setBootstrapPasscode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleBootstrap = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ token: string; user: AdminUser }>('/api/admin/bootstrap', {
        method: 'POST',
        body: JSON.stringify({ nom, email, password, bootstrapPasscode: bootstrapPasscode || undefined }),
      });
      setAdminBearerToken(res.token);
      onSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ token: string; user: AdminUser }>('/api/admin/connexion', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAdminBearerToken(res.token);
      onSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connexion refusée.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/admin/mot-de-passe-oublie', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setInfo(res.message);
      setMode('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/admin/reinitialiser-mot-de-passe', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, password }),
      });
      setInfo(res.message);
      setPassword('');
      setMode('login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Jeton invalide.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F3F3] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1A1A]/75 hover:text-[#B01E23]">
            <ArrowLeft className="w-4 h-4" />
            <span>Retour au site public</span>
          </Link>
          <ConcamLogo />
        </div>

        <div className="bg-white rounded-2xl border border-black/10 shadow-sm p-8">
          {needsSetup ? (
            <form onSubmit={handleBootstrap} className="space-y-4">
              <div className="flex items-center gap-2.5 text-[#B01E23]">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Initialisation sécurisée
                </span>
              </div>
              <h1 className="font-display text-2xl font-extrabold text-[#1A1A1A]">
                Créer le compte administrateur principal
              </h1>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                Aucun compte n’est encore configuré. Définissez votre accès administrateur (mot de passe de 12 caractères minimum, hachage Argon2id).
              </p>

              {error && (
                <div role="alert" className="rounded-lg bg-[#B01E23]/10 border border-[#B01E23] p-3 text-xs font-semibold text-[#7A1A1E]">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="setup-nom" className="block text-xs font-bold uppercase text-[#1A1A1A] mb-1">
                  Nom complet
                </label>
                <input
                  id="setup-nom"
                  type="text"
                  required
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Mme Camara Kadiatou Conté"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                />
              </div>
              <div>
                <label htmlFor="setup-email" className="block text-xs font-bold uppercase text-[#1A1A1A] mb-1">
                  Courriel professionnel
                </label>
                <input
                  id="setup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="agenceconcam@gmail.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                />
              </div>
              <div>
                <label htmlFor="setup-pass" className="block text-xs font-bold uppercase text-[#1A1A1A] mb-1">
                  Mot de passe (12 caractères min.)
                </label>
                <input
                  id="setup-pass"
                  type="password"
                  required
                  minLength={12}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                />
              </div>
              {requiresPasscode && (
                <div>
                  <label htmlFor="setup-code" className="block text-xs font-bold uppercase text-[#1A1A1A] mb-1">
                    Code d’autorisation serveur
                  </label>
                  <input
                    id="setup-code"
                    type="password"
                    required
                    value={bootstrapPasscode}
                    onChange={(e) => setBootstrapPasscode(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors cursor-pointer"
              >
                {submitting ? 'Création...' : 'Activer le tableau de bord'}
              </button>
            </form>
          ) : mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="flex items-center gap-2 text-[#B01E23]">
                <KeyRound className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Tableau de bord · Accès réservé
                </span>
              </div>
              <h1 className="font-display text-2xl font-extrabold text-[#1A1A1A]">
                Connexion à l’espace CONCAM
              </h1>

              {error && (
                <div role="alert" className="rounded-lg bg-[#B01E23]/10 border border-[#B01E23] p-3 text-xs font-semibold text-[#7A1A1E]">
                  {error}
                </div>
              )}
              {info && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-300 p-3 text-xs font-semibold text-emerald-800">
                  {info}
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="block text-xs font-bold uppercase text-[#1A1A1A] mb-1">
                  Courriel
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                />
              </div>
              <div>
                <label htmlFor="login-pass" className="block text-xs font-bold uppercase text-[#1A1A1A] mb-1">
                  Mot de passe
                </label>
                <input
                  id="login-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors cursor-pointer"
              >
                {submitting ? 'Vérification...' : 'Se connecter'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setInfo(null);
                  setMode('forgot');
                }}
                className="w-full text-center text-xs font-semibold text-[#1A1A1A]/70 hover:text-[#B01E23] pt-1 cursor-pointer"
              >
                Mot de passe oublié ?
              </button>
            </form>
          ) : mode === 'forgot' ? (
            <form onSubmit={handleForgot} className="space-y-4">
              <h1 className="font-display text-xl font-extrabold text-[#1A1A1A]">
                Récupération de mot de passe
              </h1>
              <p className="text-xs text-[#1A1A1A]/70">
                Saisissez votre adresse courriel pour recevoir un code de réinitialisation.
              </p>
              {error && (
                <div role="alert" className="rounded-lg bg-[#B01E23]/10 border border-[#B01E23] p-3 text-xs font-semibold text-[#7A1A1E]">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="forgot-email" className="block text-xs font-bold uppercase text-[#1A1A1A] mb-1">
                  Courriel
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
              >
                Envoyer les instructions
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-xs font-semibold text-[#1A1A1A]/70 hover:text-[#B01E23] cursor-pointer"
              >
                Retour à la connexion
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <h1 className="font-display text-xl font-extrabold text-[#1A1A1A]">
                Nouveau mot de passe
              </h1>
              {info && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-300 p-3 text-xs font-semibold text-emerald-800">
                  {info}
                </div>
              )}
              {error && (
                <div role="alert" className="rounded-lg bg-[#B01E23]/10 border border-[#B01E23] p-3 text-xs font-semibold text-[#7A1A1E]">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="reset-token" className="block text-xs font-bold uppercase text-[#1A1A1A] mb-1">
                  Code reçu par courriel
                </label>
                <input
                  id="reset-token"
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15"
                />
              </div>
              <div>
                <label htmlFor="reset-pass" className="block text-xs font-bold uppercase text-[#1A1A1A] mb-1">
                  Nouveau mot de passe (12 caractères min.)
                </label>
                <input
                  id="reset-pass"
                  type="password"
                  required
                  minLength={12}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
              >
                Mettre à jour le mot de passe
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-xs font-semibold text-[#1A1A1A]/70 cursor-pointer"
              >
                Retour
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
