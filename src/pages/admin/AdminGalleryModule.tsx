import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Plus, Trash2, Upload } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { ResilientImage } from '../../components/ConcamMotifs';
import type { FamilleService, GalleryAlbum, GalleryItem, MediaAsset } from '../../types';

export function AdminGalleryModule() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [families, setFamilies] = useState<FamilleService[]>([]);
  const [medias, setMedias] = useState<MediaAsset[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Quick album form
  const [albumNom, setAlbumNom] = useState('');
  const [albumFamId, setAlbumFamId] = useState('');

  // Quick multi-upload or attach item form
  const [titre, setTitre] = useState('');
  const [legende, setLegende] = useState('');
  const [familleId, setFamilleId] = useState('');
  const [albumId, setAlbumId] = useState('');
  const [mediaId, setMediaId] = useState('');
  const [bulkFiles, setBulkFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadAll = async () => {
    const [gRes, aRes, fRes, mRes] = await Promise.all([
      apiFetch<{ items: GalleryItem[] }>('/api/admin/galerie'),
      apiFetch<{ albums: GalleryAlbum[] }>('/api/admin/albums'),
      apiFetch<{ familles: FamilleService[] }>('/api/admin/familles'),
      apiFetch<{ medias: MediaAsset[] }>('/api/admin/medias'),
    ]);
    setItems(gRes.items);
    setAlbums(aRes.albums);
    setFamilies(fRes.familles);
    setMedias(mRes.medias);
    if (!familleId && fRes.familles[0]) setFamilleId(fRes.familles[0].id);
    if (!mediaId && mRes.medias[0]) setMediaId(mRes.medias[0].id);
  };

  useEffect(() => {
    loadAll().catch((e) => setError(e.message));
  }, []);

  const createAlbum = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch('/api/admin/albums', {
        method: 'POST',
        body: JSON.stringify({
          nom: albumNom,
          famille_id: albumFamId || null,
          publie: true,
        }),
      });
      setAlbumNom('');
      setNotice('Album créé avec succès.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur.');
    }
  };

  const handleBulkUploadAndPublish = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (bulkFiles && bulkFiles.length > 0) {
      setUploading(true);
      try {
        for (const file of Array.from(bulkFiles)) {
          const fd = new FormData();
          fd.append('file', file);
          fd.append('texte_alternatif', titre || file.name);
          fd.append('nom_fichier', file.name);
          const up = await apiFetch<{ media: MediaAsset }>('/api/admin/medias', {
            method: 'POST',
            body: fd,
          });
          await apiFetch('/api/admin/galerie', {
            method: 'POST',
            body: JSON.stringify({
              album_id: albumId || null,
              famille_id: familleId || null,
              media_id: up.media.id,
              titre: titre || file.name.replace(/\.[^.]+$/, ''),
              legende,
              publie: true,
            }),
          });
        }
        setBulkFiles(null);
        setTitre('');
        setLegende('');
        setNotice(`${bulkFiles.length} visuel(s) téléversé(s) et publié(s) dans la galerie.`);
        await loadAll();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du téléversement.');
      } finally {
        setUploading(false);
      }
      return;
    }

    try {
      await apiFetch('/api/admin/galerie', {
        method: 'POST',
        body: JSON.stringify({
          album_id: albumId || null,
          famille_id: familleId || null,
          media_id: mediaId,
          titre,
          legende,
          publie: true,
        }),
      });
      setTitre('');
      setLegende('');
      setNotice('Visuel ajouté à la galerie.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur.');
    }
  };

  const toggleItemPublish = async (item: GalleryItem) => {
    await apiFetch(`/api/admin/galerie/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ publie: !item.publie }),
    });
    await loadAll();
  };

  const deleteItem = async (item: GalleryItem) => {
    await apiFetch(`/api/admin/galerie/${item.id}`, { method: 'DELETE' });
    setConfirmDeleteId(null);
    await loadAll();
  };

  return (
    <div className="space-y-8">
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
        {/* Ajouter des réalisations (multi-téléversement ou médiathèque) */}
        <form onSubmit={handleBulkUploadAndPublish} className="lg:col-span-7 bg-white rounded-xl border border-black/10 p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#1A1A1A]">
            Publier une ou plusieurs réalisations
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Titre *</label>
              <input
                type="text"
                required={!bulkFiles?.length}
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder="Ex: Enseigne LED Siège Kaloum"
                className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Famille associée</label>
              <select
                value={familleId}
                onChange={(e) => setFamilleId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
              >
                {families.map((f) => (
                  <option key={f.id} value={f.id}>{f.nom}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Album</label>
              <select
                value={albumId}
                onChange={(e) => setAlbumId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
              >
                <option value="">— Sans album —</option>
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>{a.nom}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Ou média existant</label>
              <select
                value={mediaId}
                onChange={(e) => setMediaId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
              >
                {medias.map((m) => (
                  <option key={m.id} value={m.id}>{m.nom_fichier}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Légende</label>
            <input
              type="text"
              value={legende}
              onChange={(e) => setLegende(e.target.value)}
              placeholder="Courte description de la réalisation..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>

          <div>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-[#B01E23] bg-[#B01E23]/5 text-xs font-semibold text-[#B01E23] cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>
                {bulkFiles?.length
                  ? `${bulkFiles.length} fichier(s) sélectionné(s)`
                  : 'Téléverser plusieurs photos/vidéos directement'}
              </span>
              <input
                type="file"
                multiple
                accept="image/*,video/mp4,video/webm"
                className="sr-only"
                onChange={(e) => setBulkFiles(e.target.files)}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{uploading ? 'Téléversement...' : 'Publier dans la galerie'}</span>
          </button>
        </form>

        {/* Albums */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-black/10 p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#1A1A1A]">
            Albums ({albums.length})
          </h2>
          <form onSubmit={createAlbum} className="space-y-3 pb-4 border-b border-black/8">
            <input
              type="text"
              required
              value={albumNom}
              onChange={(e) => setAlbumNom(e.target.value)}
              placeholder="Nom du nouvel album..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
            />
            <div className="flex gap-2">
              <select
                value={albumFamId}
                onChange={(e) => setAlbumFamId(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-black/15"
              >
                <option value="">Famille (optionnel)</option>
                {families.map((f) => (
                  <option key={f.id} value={f.id}>{f.nom}</option>
                ))}
              </select>
              <button type="submit" className="px-4 py-2 text-xs font-bold bg-[#1A1A1A] text-white rounded-md cursor-pointer">
                Créer
              </button>
            </div>
          </form>

          <ul className="space-y-2 max-h-56 overflow-y-auto text-xs">
            {albums.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-1.5 border-b border-black/5">
                <span className="font-semibold text-[#1A1A1A]">{a.nom}</span>
                <span className="text-[#1A1A1A]/60 tabular-nums">{a.items_count ?? 0} visuels</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Liste des visuels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((it) => (
          <div key={it.id} className="bg-white rounded-xl border border-black/10 overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#F4F3F3]">
              {it.media?.type === 'video' ? (
                <video
                  src={it.media.url}
                  controls
                  muted
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ResilientImage src={it.media?.url} alt={it.titre} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#B01E23]">{it.famille_nom || 'Général'}</span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${it.publie ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                    {it.publie ? 'Publié' : 'Brouillon'}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-sm font-bold text-[#1A1A1A]">{it.titre}</h3>
                <p className="text-xs text-[#1A1A1A]/65 mt-1 line-clamp-2">{it.legende}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-black/8 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => toggleItemPublish(it)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded bg-[#F4F3F3] hover:bg-black/10 cursor-pointer"
                >
                  {it.publie ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{it.publie ? 'Dépublier' : 'Publier'}</span>
                </button>
                {confirmDeleteId === it.id ? (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => deleteItem(it)}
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
                    onClick={() => setConfirmDeleteId(it.id)}
                    aria-label={`Supprimer ${it.titre}`}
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
    </div>
  );
}
