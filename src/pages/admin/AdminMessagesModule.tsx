import { useEffect, useState, type FormEvent } from 'react';
import {
  Download,
  Mail,
  Paperclip,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { apiFetch, getAdminBearerToken } from '../../lib/api';
import type { ContactMessageRecord } from '../../types';

const STATUS_LABELS: Record<ContactMessageRecord['statut'], string> = {
  nouveau: 'Nouveau',
  lu: 'Lu',
  traite: 'Traité',
  archive: 'Archivé',
};

const STATUS_COLORS: Record<ContactMessageRecord['statut'], string> = {
  nouveau: 'bg-[#B01E23]/12 text-[#B01E23]',
  lu: 'bg-sky-50 text-sky-800',
  traite: 'bg-emerald-50 text-emerald-700',
  archive: 'bg-[#F4F3F3] text-[#1A1A1A]/70',
};

export function AdminMessagesModule() {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [filterStatut, setFilterStatut] = useState<string>('tous');
  const [selected, setSelected] = useState<ContactMessageRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [replyOpen, setReplyOpen] = useState(false);
  const [replySujet, setReplySujet] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadMessages = async () => {
    const query = filterStatut !== 'tous' ? `?statut=${encodeURIComponent(filterStatut)}` : '';
    const res = await apiFetch<{ messages: ContactMessageRecord[] }>(`/api/admin/messages${query}`);
    setMessages(res.messages);
    if (selected) {
      const updated = res.messages.find((m) => m.id === selected.id) ?? null;
      setSelected(updated);
      if (updated) setNotesDraft(updated.notes_internes);
    }
  };

  useEffect(() => {
    loadMessages().catch((e) => setError(e instanceof Error ? e.message : 'Erreur.'));
  }, [filterStatut]);

  const selectMessage = async (msg: ContactMessageRecord) => {
    setSelected(msg);
    setNotesDraft(msg.notes_internes);
    setReplyOpen(false);
    setConfirmDeleteId(null);
    setNotice(null);
    if (msg.statut === 'nouveau') {
      await apiFetch(`/api/admin/messages/${msg.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ statut: 'lu' }),
      });
      await loadMessages();
    }
  };

  const updateStatusOrNotes = async (
    msgId: string,
    payload: { statut?: ContactMessageRecord['statut']; notes_internes?: string },
  ) => {
    setError(null);
    try {
      await apiFetch(`/api/admin/messages/${msgId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setNotice('Demande mise à jour.');
      await loadMessages();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de mise à jour.');
    }
  };

  const sendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setError(null);
    setSending(true);
    try {
      const res = await apiFetch<{ emailStatus: string }>(`/api/admin/messages/${selected.id}/repondre`, {
        method: 'POST',
        body: JSON.stringify({ sujet: replySujet, message: replyBody }),
      });
      setNotice(`Réponse envoyée et dossier marqué comme traité (statut : ${res.emailStatus}).`);
      setReplyOpen(false);
      setReplyBody('');
      await loadMessages();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Envoi impossible.');
    } finally {
      setSending(false);
    }
  };

  const deleteMessage = async (id: string) => {
    setError(null);
    try {
      await apiFetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      setSelected(null);
      setNotice('Demande supprimée conformément au RGPD.');
      await loadMessages();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Suppression refusée.');
    }
  };

  const exportCsv = async () => {
    setError(null);
    try {
      const headers = new Headers();
      const token = getAdminBearerToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch('/api/admin/messages/export/csv', {
        credentials: 'include',
        headers,
      });
      if (!res.ok) {
        throw new Error(`Export impossible (${res.status})`);
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `concam-messages-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'export CSV.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(['tous', 'nouveau', 'lu', 'traite', 'archive'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatut(st)}
              className={`px-3.5 py-2 text-xs font-bold rounded-md border cursor-pointer ${
                filterStatut === st
                  ? 'bg-[#B01E23] text-white border-[#B01E23]'
                  : 'bg-white text-[#1A1A1A] border-black/10 hover:border-[#B01E23]'
              }`}
            >
              {st === 'tous' ? 'Tous les messages' : STATUS_LABELS[st]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#1A1A1A] text-white rounded-md hover:bg-[#B01E23] transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Exporter en CSV</span>
        </button>
      </div>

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
        <div className="lg:col-span-5 bg-white rounded-xl border border-black/10 divide-y divide-black/8 max-h-[620px] overflow-y-auto">
          {messages.length === 0 ? (
            <p className="p-6 text-sm text-[#1A1A1A]/60">Aucune demande dans cette catégorie.</p>
          ) : (
            messages.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => selectMessage(m)}
                className={`w-full text-left p-4 hover:bg-[#F4F3F3]/60 transition-colors cursor-pointer ${
                  selected?.id === m.id ? 'bg-[#F4F3F3] ring-1 ring-inset ring-[#B01E23]/45' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[#1A1A1A] truncate">
                    {m.nom}
                  </span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${STATUS_COLORS[m.statut]}`}>
                    {STATUS_LABELS[m.statut]}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#B01E23] mt-0.5 truncate">
                  {m.famille_service}
                </p>
                <p className="text-xs text-[#1A1A1A]/75 mt-1 truncate">{m.sujet}</p>
                <p className="text-[11px] text-[#1A1A1A]/50 mt-1 font-mono-tabular">
                  {new Date(m.created_at).toLocaleString('fr-FR')}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl border border-black/10 p-6">
          {selected ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-4">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#1A1A1A]">
                    {selected.sujet}
                  </h2>
                  <p className="text-xs text-[#1A1A1A]/70 mt-1">
                    De <strong>{selected.nom}</strong>
                    {selected.organisation ? ` (${selected.organisation})` : ''} · {selected.courriel} ·{' '}
                    <span className="font-mono-tabular">{selected.telephone}</span>
                  </p>
                </div>

                <select
                  aria-label="Changer le statut"
                  value={selected.statut}
                  onChange={(e) =>
                    updateStatusOrNotes(selected.id, {
                      statut: e.target.value as ContactMessageRecord['statut'],
                    })
                  }
                  className="px-3 py-1.5 text-xs font-bold rounded-md border border-black/15 bg-white"
                >
                  <option value="nouveau">Nouveau</option>
                  <option value="lu">Lu</option>
                  <option value="traite">Traité</option>
                  <option value="archive">Archivé</option>
                </select>
              </div>

              <div className="bg-[#F4F3F3] rounded-lg p-4 text-sm text-[#1A1A1A]/90 whitespace-pre-wrap leading-relaxed">
                {selected.corps}
              </div>

              {selected.piece_jointe_url && (
                <a
                  href={selected.piece_jointe_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-black/15 text-xs font-semibold text-[#1A1A1A] hover:border-[#B01E23]"
                >
                  <Paperclip className="w-4 h-4 text-[#B01E23]" />
                  <span>Pièce jointe : {selected.piece_jointe_nom || 'Télécharger'}</span>
                </a>
              )}

              <div className="space-y-2 pt-2 border-t border-black/10">
                <label htmlFor="msg-notes" className="block text-xs font-bold uppercase text-[#1A1A1A]">
                  Notes internes de suivi
                </label>
                <textarea
                  id="msg-notes"
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Devis envoyé, relance prévue, remarques techniques..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateStatusOrNotes(selected.id, { notes_internes: notesDraft })}
                      className="px-4 py-2 text-xs font-bold bg-[#1A1A1A] text-white rounded-md cursor-pointer"
                    >
                      Enregistrer les notes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReplySujet(`Re: ${selected.sujet} — Agence CONCAM`);
                        setReplyOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#B01E23] text-white rounded-md cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Répondre par courriel</span>
                    </button>
                  </div>

                  {confirmDeleteId === selected.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => deleteMessage(selected.id)}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-[#B01E23] rounded cursor-pointer"
                      >
                        Confirmer suppression RGPD
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1A1A1A] bg-[#F4F3F3] rounded cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selected.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#B01E23] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Supprimer</span>
                    </button>
                  )}
                </div>
              </div>

              {replyOpen && (
                <form onSubmit={sendReply} className="mt-4 p-4 rounded-xl bg-[#F4F3F3] border border-black/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase text-[#B01E23]">
                      Répondre à {selected.courriel}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setReplyOpen(false)}
                      aria-label="Annuler la réponse"
                      className="p-1 rounded hover:bg-black/10 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={replySujet}
                    onChange={(e) => setReplySujet(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-black/15 bg-white"
                  />
                  <textarea
                    rows={4}
                    required
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder="Bonjour, suite à votre demande de devis auprès de l'Agence CONCAM..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-black/15 bg-white"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#B01E23] text-white rounded-md cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sending ? 'Envoi...' : 'Envoyer et marquer traité'}</span>
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="py-16 text-center text-sm text-[#1A1A1A]/60">
              Sélectionnez une demande à gauche pour consulter les détails et répondre au client.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
