import { useEffect, useState, type DragEvent, type FormEvent } from 'react';
import { Pencil, Search, Trash2, Upload, X } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { ResilientImage } from '../../components/ConcamMotifs';
import type { MediaAsset } from '../../types';

export function AdminMediaModule() {
  const [medias, setMedias] = useState<MediaAsset[]>([]);
  const [query, setQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [nomFichier, setNomFichier] = useState('');
  const [altText, setAltText] = useState('');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadMedias = async (q = query) => {
    const suffix = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
    const res = await apiFetch<{ medias: MediaAsset[] }>(`/api/admin/medias${suffix}`);
    setMedias(res.medias);
  };

  useEffect(() => {
    loadMedias().catch((e) => setError(e instanceof Error ? e.message : 'Erreur.'));
  }, []);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Veuillez choisir ou déposer un fichier.');
      return;
    }
    setError(null);
    setNotice(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      fd.append('texte_alternatif', altText.trim());
      fd.append('nom_fichier', nomFichier.trim() || selectedFile.name);
      await apiFetch('/api/admin/medias', {
        method: 'POST',
        body: fd,
      });
      setSelectedFile(null);
      setNomFichier('');
      setAltText('');
      setNotice('Média ajouté à la médiathèque.');
      await loadMedias();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec du téléversement.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) {
      setSelectedFile(f);
      if (!nomFichier) setNomFichier(f.name);
    }
  };

  const handleEditSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    try {
      await apiFetch(`/api/admin/medias/${editing.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          nom_fichier: editing.nom_fichier,
          texte_alternatif: editing.texte_alternatif,
        }),
      });
      setEditing(null);
      setNotice('Métadonnées du média mises à jour.');
      await loadMedias();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de mise à jour.');
    }
  };

  const handleDelete = async (m: MediaAsset) => {
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/admin/medias/${m.id}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      setNotice(`Média « ${m.nom_fichier} » supprimé.`);
      await loadMedias();
    } catch (err) {
      setConfirmDeleteId(null);
      setError(err instanceof Error ? err.message : 'Suppression refusée.');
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

      {/* Upload zone */}
      <form
        onSubmit={handleUpload}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`bg-white rounded-xl border-2 border-dashed p-6 space-y-4 transition-colors ${
          dragging ? 'border-[#B01E23] bg-[#B01E23]/5' : 'border-black/15'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#1A1A1A]">
              Ajouter un média (images ≤ 25 Mo · vidéos MP4/WebM ≤ 100 Mo)
            </h2>
            <p className="text-xs text-[#1A1A1A]/65">
              Un texte alternatif descriptif est obligatoire pour l’accessibilité (WCAG 2.1 AA).
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#F4F3F3] hover:bg-black/10 text-[#1A1A1A] rounded-md cursor-pointer">
            <Upload className="w-4 h-4 text-[#B01E23]" />
            <span>{selectedFile ? selectedFile.name : 'Choisir un fichier'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/svg+xml,video/mp4,video/webm"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setSelectedFile(f);
                if (f) setNomFichier(f.name);
              }}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="media-nom" className="block text-xs font-bold uppercase mb-1">
              Nom du fichier
            </label>
            <input
              id="media-nom"
              type="text"
              value={nomFichier}
              onChange={(e) => setNomFichier(e.target.value)}
              placeholder="Ex: enseigne-kaloum-2026.jpg"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
          <div>
            <label htmlFor="media-alt" className="block text-xs font-bold uppercase mb-1">
              Texte alternatif (obligatoire) *
            </label>
            <input
              id="media-alt"
              type="text"
              required
              minLength={2}
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Ex: Enseigne lumineuse posée à Kaloum"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Téléversement...' : 'Téléverser dans la médiathèque'}</span>
        </button>
      </form>

      {/* Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-[#1A1A1A]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              loadMedias(e.target.value).catch(() => {});
            }}
            placeholder="Rechercher par nom de fichier ou texte alternatif..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-white rounded-lg border border-black/15"
          />
        </div>
        <span className="text-xs font-semibold text-[#1A1A1A]/65 tabular-nums">
          {medias.length} média(s)
        </span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {medias.map((m) => (
          <div key={m.id} className="bg-white rounded-xl border border-black/10 overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#F4F3F3] relative overflow-hidden">
              {m.type === 'video' ? (
                <video
                  src={m.url}
                  controls
                  muted
                  preload="metadata"
                  className="w-full h-full object-cover bg-black"
                />
              ) : (
                <ResilientImage src={m.url} alt={m.texte_alternatif} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1A1A1A] truncate" title={m.nom_fichier}>
                  {m.nom_fichier}
                </p>
                <p className="text-[11px] text-[#1A1A1A]/65 line-clamp-2 mt-1">
                  Alt : {m.texte_alternatif}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-black/8">
                <button
                  type="button"
                  onClick={() => setEditing(m)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A1A1A] hover:text-[#B01E23] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Éditer</span>
                </button>
                {confirmDeleteId === m.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDelete(m)}
                      className="px-2 py-1 text-[11px] font-bold bg-[#B01E23] text-white rounded cursor-pointer"
                    >
                      Supprimer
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
                    onClick={() => setConfirmDeleteId(m.id)}
                    aria-label={`Supprimer ${m.nom_fichier}`}
                    className="p-1.5 rounded text-[#B01E23] hover:bg-[#B01E23]/10 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleEditSave} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#1A1A1A]">Modifier le média</h3>
              <button type="button" onClick={() => setEditing(null)} aria-label="Fermer" className="p-1.5 rounded hover:bg-[#F4F3F3] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Nom de fichier</label>
              <input
                type="text"
                required
                value={editing.nom_fichier}
                onChange={(e) => setEditing({ ...editing, nom_fichier: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Texte alternatif *</label>
              <input
                type="text"
                required
                minLength={2}
                value={editing.texte_alternatif}
                onChange={(e) => setEditing({ ...editing, texte_alternatif: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="submit" className="px-5 py-2 text-xs font-bold bg-[#B01E23] text-white rounded-md cursor-pointer">
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
