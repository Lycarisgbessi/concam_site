import { useEffect, useState, type FormEvent } from 'react';
import { Eye, FileText, Save, X } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { ResilientImage } from '../../components/ConcamMotifs';
import type { MediaAsset } from '../../types';

interface AdminPageSummary {
  id: string;
  slug: string;
  titre: string;
  hero_titre: string;
  hero_sous_titre: string;
  media_id: string | null;
  publie: number;
  updated_at: string;
}

interface AdminPageDetail {
  id: string;
  slug: string;
  titre: string;
  hero_titre: string;
  hero_sous_titre: string;
  media_id: string | null;
  publie: boolean;
  contenu_json: Record<string, unknown>;
  media: MediaAsset | null;
  updated_at?: string;
}

const SLUG_TO_PUBLIC_PATH: Record<string, string> = {
  accueil: '/',
  'a-propos': '/a-propos',
  services: '/services',
  galerie: '/galerie',
  contact: '/contact',
  'mentions-legales': '/mentions-legales',
};

export function AdminPagesModule({ onDataChanged }: { onDataChanged: () => void }) {
  const [pages, setPages] = useState<AdminPageSummary[]>([]);
  const [medias, setMedias] = useState<MediaAsset[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('accueil');
  const [detail, setDetail] = useState<AdminPageDetail | null>(null);
  const [contenuRaw, setContenuRaw] = useState<string>('{}');
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{ pages: AdminPageSummary[] }>('/api/admin/pages'),
      apiFetch<{ medias: MediaAsset[] }>('/api/admin/medias'),
    ])
      .then(([pRes, mRes]) => {
        setPages(pRes.pages);
        setMedias(mRes.medias);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Erreur de chargement.'));
  }, []);

  useEffect(() => {
    if (!selectedSlug) return;
    setError(null);
    setNotice(null);
    apiFetch<{ page: AdminPageDetail }>(`/api/admin/pages/${selectedSlug}`)
      .then((res) => {
        setDetail(res.page);
        setContenuRaw(JSON.stringify(res.page.contenu_json ?? {}, null, 2));
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Page introuvable.'));
  }, [selectedSlug]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setError(null);
    setNotice(null);

    let parsedJson: Record<string, unknown>;
    try {
      const candidate = JSON.parse(contenuRaw);
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
        throw new Error('Le contenu structuré doit être un objet JSON valide.');
      }
      parsedJson = candidate as Record<string, unknown>;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'JSON structuré invalide.');
      return;
    }

    setSaving(true);
    try {
      await apiFetch(`/api/admin/pages/${detail.slug}`, {
        method: 'PATCH',
        body: JSON.stringify({
          titre: detail.titre,
          hero_titre: detail.hero_titre,
          hero_sous_titre: detail.hero_sous_titre,
          media_id: detail.media_id || null,
          contenu_json: parsedJson,
          publie: detail.publie,
        }),
      });
      setNotice(`Contenu éditorial « ${detail.titre} » mis à jour.`);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de sauvegarder.');
    } finally {
      setSaving(false);
    }
  };

  const selectedMedia = medias.find((m) => m.id === detail?.media_id) ?? detail?.media ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {pages.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setSelectedSlug(p.slug)}
              className={`px-3.5 py-2 text-xs font-bold rounded-md border transition-colors cursor-pointer ${
                selectedSlug === p.slug
                  ? 'bg-[#B01E23] text-white border-[#B01E23]'
                  : 'bg-white text-[#1A1A1A] border-black/10 hover:border-[#B01E23]'
              }`}
            >
              {p.titre}
            </button>
          ))}
        </div>

        {detail && (
          <a
            href={SLUG_TO_PUBLIC_PATH[detail.slug] ?? '/'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1A1A1A] bg-white border border-black/15 rounded-md hover:border-[#B01E23]"
          >
            <Eye className="w-3.5 h-3.5 text-[#B01E23]" />
            <span>Voir sur le site public</span>
          </a>
        )}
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

      {detail ? (
        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-xl border border-black/10 p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#B01E23]">
              <FileText className="w-4 h-4" />
              <h2 className="font-display text-base font-bold text-[#1A1A1A]">
                En-tête héro & visuel de la page
              </h2>
            </div>

            <div>
              <label htmlFor="page-titre" className="block text-xs font-bold uppercase mb-1">
                Titre de la page *
              </label>
              <input
                id="page-titre"
                type="text"
                required
                value={detail.titre}
                onChange={(e) => setDetail({ ...detail, titre: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15"
              />
            </div>

            <div>
              <label htmlFor="page-hero-titre" className="block text-xs font-bold uppercase mb-1">
                Titre Héro (accroche principale) *
              </label>
              <input
                id="page-hero-titre"
                type="text"
                required
                value={detail.hero_titre}
                onChange={(e) => setDetail({ ...detail, hero_titre: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15"
              />
            </div>

            <div>
              <label htmlFor="page-hero-sub" className="block text-xs font-bold uppercase mb-1">
                Sous-titre Héro *
              </label>
              <textarea
                id="page-hero-sub"
                rows={3}
                required
                value={detail.hero_sous_titre}
                onChange={(e) => setDetail({ ...detail, hero_sous_titre: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15"
              />
            </div>

            <div>
              <label htmlFor="page-hero-media" className="block text-xs font-bold uppercase mb-1">
                Visuel Héro (Image ou Vidéo de la Médiathèque)
              </label>
              <select
                id="page-hero-media"
                value={detail.media_id || ''}
                onChange={(e) => setDetail({ ...detail, media_id: e.target.value || null })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 bg-white"
              >
                <option value="">— Aucun visuel spécifique —</option>
                {medias.map((m) => (
                  <option key={m.id} value={m.id}>
                    [{m.type}] {m.nom_fichier}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="page-json" className="block text-xs font-bold uppercase mb-1">
                Blocs éditoriaux structurés (JSON)
              </label>
              <textarea
                id="page-json"
                rows={11}
                value={contenuRaw}
                onChange={(e) => setContenuRaw(e.target.value)}
                spellCheck={false}
                className="w-full px-3.5 py-2.5 text-xs font-mono-tabular rounded-lg border border-black/15 bg-[#F4F3F3]/40 focus:outline-none focus:border-[#B01E23]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/8">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#1A1A1A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={detail.publie}
                  onChange={(e) => setDetail({ ...detail, publie: e.target.checked })}
                />
                <span>Page publiée</span>
              </label>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="px-4 py-2.5 text-xs font-bold bg-[#F4F3F3] text-[#1A1A1A] rounded-md cursor-pointer"
                >
                  Prévisualiser le Héro
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Sauvegarde...' : 'Publier les modifications'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-xl border border-black/10 p-6 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#1A1A1A]">
                Aperçu du visuel sélectionné
              </h3>
              <div className="aspect-[16/10] rounded-lg overflow-hidden bg-[#1A1A1A] border border-black/10">
                {selectedMedia?.type === 'video' ? (
                  <video src={selectedMedia.url} controls className="w-full h-full object-cover" />
                ) : (
                  <ResilientImage
                    src={selectedMedia?.url}
                    alt={selectedMedia?.texte_alternatif || detail.hero_titre}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <p className="text-xs text-[#1A1A1A]/65">
                Dernière mise à jour :{' '}
                <span className="font-mono-tabular">
                  {detail.updated_at ? new Date(detail.updated_at).toLocaleString('fr-FR') : '—'}
                </span>
              </p>
            </div>
          </div>
        </form>
      ) : (
        <div className="h-56 bg-white rounded-xl border border-black/10 animate-pulse" />
      )}

      {previewOpen && detail && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] text-white rounded-2xl max-w-3xl w-full overflow-hidden border border-white/15">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-white/80">
                Aperçu Héro — {detail.titre}
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Fermer la prévisualisation"
                className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative h-72 flex items-end p-8">
              {selectedMedia && (
                <img
                  src={selectedMedia.url}
                  alt={detail.hero_titre}
                  className="absolute inset-0 w-full h-full object-cover opacity-50"
                />
              )}
              <div className="relative z-10 max-w-xl">
                <h2 className="font-display text-3xl font-extrabold">{detail.hero_titre}</h2>
                <p className="mt-2 text-sm text-white/85">{detail.hero_sous_titre}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
