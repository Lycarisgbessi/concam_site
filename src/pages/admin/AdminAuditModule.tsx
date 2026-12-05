import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import type { AuditEntry } from '../../types';

export function AdminAuditModule() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [entite, setEntite] = useState('toutes');
  const [date, setDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadJournal = async () => {
    const params = new URLSearchParams();
    if (entite !== 'toutes') params.set('entite', entite);
    if (date) params.set('date', date);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await apiFetch<{ entries: AuditEntry[] }>(`/api/admin/journal${qs}`);
    setEntries(res.entries);
  };

  useEffect(() => {
    loadJournal().catch((e) => setError(e instanceof Error ? e.message : 'Erreur.'));
  }, [entite, date]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 bg-white rounded-xl border border-black/10 p-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#B01E23]" />
          <label htmlFor="audit-entite" className="text-xs font-bold uppercase text-[#1A1A1A]">
            Entité :
          </label>
          <select
            id="audit-entite"
            value={entite}
            onChange={(e) => setEntite(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-md border border-black/15 bg-white"
          >
            <option value="toutes">Toutes les entités</option>
            <option value="famille_service">Familles de services</option>
            <option value="sous_service">Sous-services</option>
            <option value="item_galerie">Galerie</option>
            <option value="album_galerie">Albums</option>
            <option value="page">Pages éditoriales</option>
            <option value="parametre_site">Paramètres & Vitrine Vidéo</option>
            <option value="chatbot_faq">Chatbot & FAQ</option>
            <option value="message_contact">Messagerie</option>
            <option value="media">Médiathèque</option>
            <option value="users">Utilisateurs</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="audit-date" className="text-xs font-bold uppercase text-[#1A1A1A]">
            Date :
          </label>
          <input
            id="audit-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-md border border-black/15"
          />
          {date && (
            <button
              type="button"
              onClick={() => setDate('')}
              className="text-xs font-semibold text-[#B01E23] hover:underline cursor-pointer"
            >
              Effacer
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-[#B01E23]/10 border border-[#B01E23] p-3.5 text-xs font-semibold text-[#7A1A1E]">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-black/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F3F3] text-[#1A1A1A]/75 uppercase">
              <tr>
                <th className="py-3 px-4">Horodatage</th>
                <th className="py-3 px-4">Utilisateur</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entité</th>
                <th className="py-3 px-4">Détails</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/8">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#1A1A1A]/60">
                    Aucune entrée enregistrée pour ce filtre.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#F4F3F3]/50">
                    <td className="py-2.5 px-4 font-mono-tabular whitespace-nowrap text-[#1A1A1A]/70">
                      {new Date(entry.created_at).toLocaleString('fr-FR')}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-[#1A1A1A]">
                      {entry.utilisateur_nom}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="inline-block px-2 py-0.5 rounded bg-[#F4F3F3] font-semibold">
                        {entry.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-[#B01E23]">
                      {entry.entite}
                    </td>
                    <td className="py-2.5 px-4 text-[#1A1A1A]/70 truncate max-w-xs">
                      {JSON.stringify(entry.details)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
