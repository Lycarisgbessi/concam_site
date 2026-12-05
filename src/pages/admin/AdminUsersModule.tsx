import { useEffect, useState, type FormEvent } from 'react';
import { Shield, UserPlus } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import type { AdminUser } from '../../types';

export function AdminUsersModule({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'editeur'>('editeur');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadUsers = async () => {
    const res = await apiFetch<{ users: AdminUser[] }>('/api/admin/utilisateurs');
    setUsers(res.users);
  };

  useEffect(() => {
    loadUsers().catch((e) => setError(e instanceof Error ? e.message : 'Erreur.'));
  }, []);

  const createUser = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await apiFetch('/api/admin/utilisateurs', {
        method: 'POST',
        body: JSON.stringify({ nom, email, password, role }),
      });
      setNom('');
      setEmail('');
      setPassword('');
      setNotice('Compte utilisateur créé avec succès.');
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Création impossible.');
    }
  };

  const toggleActive = async (u: AdminUser) => {
    setError(null);
    try {
      await apiFetch(`/api/admin/utilisateurs/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ actif: u.actif !== 1 }),
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action refusée.');
    }
  };

  const toggleRole = async (u: AdminUser) => {
    setError(null);
    try {
      await apiFetch(`/api/admin/utilisateurs/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: u.role === 'admin' ? 'editeur' : 'admin' }),
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action refusée.');
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div role="alert" className="rounded-lg bg-[#B01E23]/10 border border-[#B01E23] p-3.5 text-xs font-semibold text-[#7A1A1E]">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-300 p-3.5 text-xs font-semibold text-emerald-800">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={createUser} className="lg:col-span-5 bg-white rounded-xl border border-black/10 p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#B01E23]">
            <UserPlus className="w-4 h-4" />
            <h2 className="font-display text-base font-bold text-[#1A1A1A]">
              Ajouter un collaborateur
            </h2>
          </div>

          <div>
            <label htmlFor="u-nom" className="block text-xs font-bold uppercase mb-1">Nom complet *</label>
            <input
              id="u-nom"
              type="text"
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
          <div>
            <label htmlFor="u-email" className="block text-xs font-bold uppercase mb-1">Courriel *</label>
            <input
              id="u-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
          <div>
            <label htmlFor="u-pass" className="block text-xs font-bold uppercase mb-1">
              Mot de passe (12 caractères min.) *
            </label>
            <input
              id="u-pass"
              type="password"
              required
              minLength={12}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
          <div>
            <label htmlFor="u-role" className="block text-xs font-bold uppercase mb-1">Rôle *</label>
            <select
              id="u-role"
              value={role}
              onChange={(e) => setRole(e.target.value as 'admin' | 'editeur')}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15 bg-white"
            >
              <option value="editeur">Éditeur (contenus, galerie, messagerie)</option>
              <option value="admin">Administrateur complet</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 text-xs font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
          >
            Créer le compte
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-xl border border-black/10 p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#B01E23]">
            <Shield className="w-4 h-4" />
            <h2 className="font-display text-base font-bold text-[#1A1A1A]">
              Comptes d’administration ({users.length})
            </h2>
          </div>

          <div className="divide-y divide-black/8 text-xs">
            {users.map((u) => (
              <div key={u.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-[#1A1A1A]">{u.nom}</p>
                  <p className="text-[#1A1A1A]/65">{u.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={u.id === currentUserId}
                    onClick={() => toggleRole(u)}
                    className="px-2.5 py-1 rounded bg-[#F4F3F3] font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {u.role === 'admin' ? 'Administrateur' : 'Éditeur'}
                  </button>
                  <button
                    type="button"
                    disabled={u.id === currentUserId}
                    onClick={() => toggleActive(u)}
                    className={`px-2.5 py-1 rounded font-semibold disabled:opacity-50 cursor-pointer ${
                      u.actif === 1 ? 'bg-emerald-50 text-emerald-700' : 'bg-[#B01E23]/10 text-[#B01E23]'
                    }`}
                  >
                    {u.actif === 1 ? 'Actif' : 'Désactivé'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
