import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import type { ChatbotConfig, ChatbotQaItem } from '../../types';

interface QaDraft {
  id: string;
  categorie: string;
  question: string;
  mots_cles_text: string;
  reponse: string;
  cta_label: string;
  cta_href: string;
  actif: boolean;
  isNew: boolean;
}

export function AdminChatbotModule({ onDataChanged }: { onDataChanged: () => void }) {
  const [config, setConfig] = useState<ChatbotConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<string>('Toutes');
  const [searchTerm, setSearchTerm] = useState('');
  const [draft, setDraft] = useState<QaDraft | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadConfig = async () => {
    try {
      const res = await apiFetch<{ config: ChatbotConfig }>('/api/admin/chatbot');
      setConfig(res.config);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur de chargement du chatbot.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const persistConfig = async (nextConfig: ChatbotConfig, successMessage: string) => {
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      const payload: ChatbotConfig = {
        ...nextConfig,
        qas: nextConfig.qas.map((qa, idx) => ({ ...qa, ordre: idx + 1 })),
      };
      const res = await apiFetch<{ config: ChatbotConfig }>('/api/admin/chatbot', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setConfig(res.config);
      setNotice(successMessage);
      onDataChanged();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur lors de la sauvegarde.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const qa of config?.qas ?? []) {
      if (qa.categorie) set.add(qa.categorie);
    }
    return ['Toutes', ...Array.from(set)];
  }, [config]);

  const filteredQas = useMemo(() => {
    if (!config) return [];
    const qLower = searchTerm.trim().toLowerCase();
    return config.qas.filter((qa) => {
      if (categoryFilter !== 'Toutes' && qa.categorie !== categoryFilter) return false;
      if (!qLower) return true;
      return (
        qa.question.toLowerCase().includes(qLower) ||
        qa.reponse.toLowerCase().includes(qLower) ||
        qa.categorie.toLowerCase().includes(qLower) ||
        qa.mots_cles.some((kw) => kw.toLowerCase().includes(qLower))
      );
    });
  }, [config, categoryFilter, searchTerm]);

  if (loading || !config) {
    return <div className="h-56 bg-white rounded-xl border border-black/10 animate-pulse" />;
  }

  const handleSaveGeneral = async (e: FormEvent) => {
    e.preventDefault();
    await persistConfig(config, 'Paramètres généraux du chatbot enregistrés.');
  };

  const openCreateModal = () => {
    setDraft({
      id: `qa-${Date.now()}`,
      categorie: 'Services & Catalogue',
      question: '',
      mots_cles_text: '',
      reponse: '',
      cta_label: '',
      cta_href: '',
      actif: true,
      isNew: true,
    });
  };

  const openEditModal = (qa: ChatbotQaItem) => {
    setDraft({
      id: qa.id,
      categorie: qa.categorie,
      question: qa.question,
      mots_cles_text: qa.mots_cles.join(', '),
      reponse: qa.reponse,
      cta_label: qa.cta_label ?? '',
      cta_href: qa.cta_href ?? '',
      actif: qa.actif,
      isNew: false,
    });
  };

  const handleSaveDraft = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;

    const keywords = draft.mots_cles_text
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const item: ChatbotQaItem = {
      id: draft.id,
      categorie: draft.categorie.trim(),
      question: draft.question.trim(),
      mots_cles: keywords,
      reponse: draft.reponse.trim(),
      cta_label: draft.cta_label.trim(),
      cta_href: draft.cta_href.trim(),
      ordre: config.qas.length + 1,
      actif: draft.actif,
    };

    const nextQas = draft.isNew
      ? [...config.qas, item]
      : config.qas.map((existing) => (existing.id === item.id ? { ...item, ordre: existing.ordre } : existing));

    const ok = await persistConfig(
      { ...config, qas: nextQas },
      draft.isNew ? 'Nouvelle question ajoutée au chatbot.' : 'Question/réponse mise à jour.',
    );
    if (ok) {
      setDraft(null);
    }
  };

  const toggleQaActive = async (qa: ChatbotQaItem) => {
    const nextQas = config.qas.map((item) =>
      item.id === qa.id ? { ...item, actif: !item.actif } : item,
    );
    await persistConfig(
      { ...config, qas: nextQas },
      qa.actif ? 'Question masquée sur le site public.' : 'Question activée sur le site public.',
    );
  };

  const moveQa = async (qaId: string, direction: -1 | 1) => {
    const index = config.qas.findIndex((q) => q.id === qaId);
    const targetIdx = index + direction;
    if (index === -1 || targetIdx < 0 || targetIdx >= config.qas.length) return;
    const copy = [...config.qas];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    await persistConfig({ ...config, qas: copy }, 'Ordre des questions mis à jour.');
  };

  const deleteQa = async (qaId: string) => {
    const nextQas = config.qas.filter((item) => item.id !== qaId);
    const ok = await persistConfig({ ...config, qas: nextQas }, 'Question supprimée du chatbot.');
    if (ok) setConfirmDeleteId(null);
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

      {/* Paramètres généraux du widget Chatbot */}
      <form onSubmit={handleSaveGeneral} className="bg-white rounded-xl border border-black/10 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/8 pb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-[#B01E23]/10 text-[#B01E23] flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-extrabold text-[#1A1A1A]">
                Configuration de l’assistant FAQ
              </h2>
              <p className="text-xs text-[#1A1A1A]/65">
                Gérez l’affichage public du chatbot, ses messages d’accueil et sa base de questions/réponses pré-configurées.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#F4F3F3] border border-black/10 text-xs font-bold text-[#1A1A1A] cursor-pointer">
            <input
              type="checkbox"
              checked={config.actif}
              onChange={(e) => setConfig({ ...config, actif: e.target.checked })}
            />
            <span className="whitespace-nowrap">
              {config.actif ? 'Chatbot actif sur le site public' : 'Chatbot désactivé'}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bot-titre" className="block text-xs font-bold uppercase mb-1">
              Titre de la fenêtre
            </label>
            <input
              id="bot-titre"
              type="text"
              required
              value={config.titre}
              onChange={(e) => setConfig({ ...config, titre: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
          <div>
            <label htmlFor="bot-sous-titre" className="block text-xs font-bold uppercase mb-1">
              Sous-titre descriptif
            </label>
            <input
              id="bot-sous-titre"
              type="text"
              required
              value={config.sous_titre}
              onChange={(e) => setConfig({ ...config, sous_titre: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bot-accueil" className="block text-xs font-bold uppercase mb-1">
              Message d’accueil automatique
            </label>
            <textarea
              id="bot-accueil"
              rows={3}
              required
              value={config.message_accueil}
              onChange={(e) => setConfig({ ...config, message_accueil: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
          <div>
            <label htmlFor="bot-repli" className="block text-xs font-bold uppercase mb-1">
              Message de repli (si aucun mot-clé ne correspond)
            </label>
            <textarea
              id="bot-repli"
              rows={3}
              required
              value={config.message_repli}
              onChange={(e) => setConfig({ ...config, message_repli: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#1A1A1A] hover:bg-[#B01E23] text-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}</span>
          </button>
        </div>
      </form>

      {/* Base de Questions & Réponses pré-faites */}
      <div className="bg-white rounded-xl border border-black/10 overflow-hidden">
        <div className="p-5 border-b border-black/8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#1A1A1A]">
              Questions & réponses pré-faites ({config.qas.length})
            </h2>
            <p className="text-xs text-[#1A1A1A]/65">
              {config.qas.filter((q) => q.actif).length} active(s) sur le site public · Classement par priorité d’affichage.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#B01E23] hover:bg-[#7A1A1E] text-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle question / réponse</span>
          </button>
        </div>

        <div className="p-4 bg-[#F4F3F3]/60 border-b border-black/8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-bold rounded-md border whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                    : 'bg-white text-[#1A1A1A] border-black/10 hover:border-[#B01E23]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-[#1A1A1A]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filtrer par question ou mot-clé..."
              aria-label="Filtrer les questions"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-black/15 bg-white"
            />
          </div>
        </div>

        <div className="divide-y divide-black/8">
          {filteredQas.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#1A1A1A]/60">
              Aucune question ne correspond à ce filtre.
            </p>
          ) : (
            filteredQas.map((qa, idx) => (
              <div key={qa.id} className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4 hover:bg-[#F4F3F3]/35">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#B01E23]/10 text-[#B01E23] whitespace-nowrap">
                      {qa.categorie}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded whitespace-nowrap ${
                        qa.actif ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {qa.actif ? 'Visible' : 'Masquée'}
                    </span>
                    {qa.cta_href && (
                      <span className="text-[11px] font-mono-tabular text-[#1A1A1A]/60">
                        Bouton : {qa.cta_label || qa.cta_href} ({qa.cta_href})
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-sm font-bold text-[#1A1A1A]">{qa.question}</h3>
                  <p className="text-xs text-[#1A1A1A]/75 leading-relaxed">{qa.reponse}</p>

                  {qa.mots_cles.length > 0 && (
                    <p className="text-[11px] text-[#1A1A1A]/55 pt-1">
                      Mots-clés : {qa.mots_cles.join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={saving || idx === 0}
                    onClick={() => moveQa(qa.id, -1)}
                    aria-label={`Monter ${qa.question}`}
                    className="p-1.5 rounded hover:bg-black/10 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={saving || idx === filteredQas.length - 1}
                    onClick={() => moveQa(qa.id, 1)}
                    aria-label={`Descendre ${qa.question}`}
                    className="p-1.5 rounded hover:bg-black/10 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => toggleQaActive(qa)}
                    aria-label={qa.actif ? `Masquer ${qa.question}` : `Activer ${qa.question}`}
                    className="p-1.5 rounded hover:bg-black/10 cursor-pointer"
                  >
                    {qa.actif ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-[#B01E23]" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(qa)}
                    aria-label={`Modifier ${qa.question}`}
                    className="p-1.5 rounded hover:bg-black/10 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  {confirmDeleteId === qa.id ? (
                    <div className="inline-flex items-center gap-1 ml-1">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => deleteQa(qa.id)}
                        className="px-2 py-1 text-[11px] font-bold bg-[#B01E23] text-white rounded cursor-pointer"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 text-[11px] font-semibold bg-[#F4F3F3] rounded cursor-pointer"
                      >
                        Non
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(qa.id)}
                      aria-label={`Supprimer ${qa.question}`}
                      className="p-1.5 rounded text-[#B01E23] hover:bg-[#B01E23]/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modale d'ajout / édition d'une Q&A */}
      {draft && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-black/8 pb-3">
              <h2 className="font-display text-lg font-extrabold text-[#1A1A1A]">
                {draft.isNew ? 'Ajouter une question / réponse' : 'Modifier la question / réponse'}
              </h2>
              <button
                type="button"
                onClick={() => setDraft(null)}
                aria-label="Fermer"
                className="p-2 hover:bg-[#F4F3F3] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDraft} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Catégorie *</label>
                  <input
                    type="text"
                    required
                    value={draft.categorie}
                    onChange={(e) => setDraft({ ...draft, categorie: e.target.value })}
                    placeholder="Ex: Devis & Délais"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.actif}
                      onChange={(e) => setDraft({ ...draft, actif: e.target.checked })}
                    />
                    <span>Question active sur le site</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Question affichée *</label>
                <input
                  type="text"
                  required
                  value={draft.question}
                  onChange={(e) => setDraft({ ...draft, question: e.target.value })}
                  placeholder="Ex: Quels sont vos délais pour des cartes de visite ?"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Réponse pré-configurée *</label>
                <textarea
                  rows={4}
                  required
                  value={draft.reponse}
                  onChange={(e) => setDraft({ ...draft, reponse: e.target.value })}
                  placeholder="Réponse claire et complète..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Mots-clés de détection (séparés par des virgules)
                </label>
                <input
                  type="text"
                  value={draft.mots_cles_text}
                  onChange={(e) => setDraft({ ...draft, mots_cles_text: e.target.value })}
                  placeholder="devis, tarif, prix, delai, facture"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Libellé du bouton d’action (optionnel)</label>
                  <input
                    type="text"
                    value={draft.cta_label}
                    onChange={(e) => setDraft({ ...draft, cta_label: e.target.value })}
                    placeholder="Ex: Demander un devis"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Lien de redirection (optionnel)</label>
                  <input
                    type="text"
                    value={draft.cta_href}
                    onChange={(e) => setDraft({ ...draft, cta_href: e.target.value })}
                    placeholder="Ex: /contact?intent=devis"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-black/10">
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="px-4 py-2 text-xs font-bold bg-[#F4F3F3] text-[#1A1A1A] rounded-md cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-bold bg-[#B01E23] hover:bg-[#7A1A1E] text-white rounded-md cursor-pointer"
                >
                  {saving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
