import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { ResilientImage } from '../../components/ConcamMotifs';
import type { FamilleService, MediaAsset, PoleType, SousServiceItem } from '../../types';

export function AdminServicesModule({ onDataChanged }: { onDataChanged: () => void }) {
  const [subTab, setSubTab] = useState<'sous-services' | 'familles'>('sous-services');
  const [families, setFamilies] = useState<FamilleService[]>([]);
  const [subServices, setSubServices] = useState<SousServiceItem[]>([]);
  const [medias, setMedias] = useState<MediaAsset[]>([]);
  const [filterFamId, setFilterFamId] = useState<string>('toutes');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Modal states
  const [editingSub, setEditingSub] = useState<Partial<SousServiceItem> | null>(null);
  const [previewSub, setPreviewSub] = useState<Partial<SousServiceItem> | null>(null);
  const [editingFam, setEditingFam] = useState<Partial<FamilleService> | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [confirmDeleteSubId, setConfirmDeleteSubId] = useState<string | null>(null);
  const [confirmDeleteFamId, setConfirmDeleteFamId] = useState<string | null>(null);

  const loadAll = async () => {
    const [fRes, sRes, mRes] = await Promise.all([
      apiFetch<{ familles: FamilleService[] }>('/api/admin/familles'),
      apiFetch<{ sous_services: SousServiceItem[] }>('/api/admin/sous-services'),
      apiFetch<{ medias: MediaAsset[] }>('/api/admin/medias'),
    ]);
    setFamilies(fRes.familles);
    setSubServices(sRes.sous_services);
    setMedias(mRes.medias);
  };

  useEffect(() => {
    loadAll().catch((e) => setError(e.message));
  }, []);

  const displayedSubs =
    filterFamId === 'toutes'
      ? subServices
      : subServices.filter((s) => s.famille_id === filterFamId);

  const toggleSubPublish = async (sub: SousServiceItem) => {
    setError(null);
    try {
      await apiFetch(`/api/admin/sous-services/${sub.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ publie: !sub.publie }),
      });
      await loadAll();
      onDataChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur.');
    }
  };

  const deleteSub = async (sub: SousServiceItem) => {
    setError(null);
    try {
      await apiFetch(`/api/admin/sous-services/${sub.id}`, { method: 'DELETE' });
      setConfirmDeleteSubId(null);
      setNotice(`Sous-service « ${sub.nom} » supprimé.`);
      await loadAll();
      onDataChanged();
    } catch (e) {
      setConfirmDeleteSubId(null);
      setError(e instanceof Error ? e.message : 'Suppression impossible.');
    }
  };

  const moveSubOrder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= displayedSubs.length) return;
    const copy = [...displayedSubs];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    await apiFetch('/api/admin/sous-services/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ ids: copy.map((x) => x.id) }),
    });
    await loadAll();
    onDataChanged();
  };

  const handleDropOnSub = async (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    const copy = [...displayedSubs];
    const fromIdx = copy.findIndex((x) => x.id === draggedId);
    const toIdx = copy.findIndex((x) => x.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setDraggedId(null);
    await apiFetch('/api/admin/sous-services/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ ids: copy.map((x) => x.id) }),
    });
    await loadAll();
    onDataChanged();
  };

  const saveSubForm = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingSub) return;
    setError(null);
    const cleanedOptions = (editingSub.options ?? [])
      .map((opt) => ({
        label: opt.label.trim(),
        valeurs: opt.valeurs.map((v) => v.trim()).filter(Boolean),
      }))
      .filter((opt) => opt.label.length > 0 && opt.valeurs.length > 0);

    const cleanedUsages = (editingSub.usages ?? [])
      .map((u) => u.trim())
      .filter(Boolean);

    const payload = {
      famille_id: editingSub.famille_id || families[0]?.id,
      nom: editingSub.nom || '',
      slug: editingSub.slug || undefined,
      description: editingSub.description || '',
      options: cleanedOptions,
      usages: cleanedUsages.length > 0 ? cleanedUsages : ['Entreprises'],
      images_ids: editingSub.images_ids ?? [],
      publie: editingSub.publie ?? false,
    };

    try {
      if (editingSub.id) {
        await apiFetch(`/api/admin/sous-services/${editingSub.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setNotice(`Fiche « ${payload.nom} » mise à jour.`);
      } else {
        await apiFetch('/api/admin/sous-services', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setNotice(`Fiche « ${payload.nom} » créée.`);
      }
      setEditingSub(null);
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de sauvegarde.');
    }
  };

  const saveFamForm = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingFam) return;
    setError(null);
    const payload = {
      nom: editingFam.nom || '',
      slug: editingFam.slug || undefined,
      pole: (editingFam.pole || 'Marquage et Impression') as PoleType,
      resume: editingFam.resume || '',
      description_longue: editingFam.description_longue || '',
      media_couverture_id: editingFam.media_couverture_id ?? null,
      publie: editingFam.publie ?? true,
    };

    try {
      if (editingFam.id) {
        await apiFetch(`/api/admin/familles/${editingFam.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setNotice(`Famille « ${payload.nom} » mise à jour.`);
      } else {
        await apiFetch('/api/admin/familles', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setNotice(`Famille « ${payload.nom} » créée.`);
      }
      setEditingFam(null);
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur.');
    }
  };

  const deleteFam = async (fam: FamilleService) => {
    setError(null);
    try {
      await apiFetch(`/api/admin/familles/${fam.id}`, { method: 'DELETE' });
      setConfirmDeleteFamId(null);
      setNotice(`Famille « ${fam.nom} » supprimée.`);
      await loadAll();
      onDataChanged();
    } catch (err) {
      setConfirmDeleteFamId(null);
      setError(err instanceof Error ? err.message : 'Suppression refusée.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-[#F4F3F3] p-1 rounded-lg border border-black/8">
          <button
            type="button"
            onClick={() => setSubTab('sous-services')}
            className={`px-4 py-2 text-xs font-bold rounded-md cursor-pointer ${
              subTab === 'sous-services' ? 'bg-white text-[#B01E23] shadow-sm' : 'text-[#1A1A1A]/75'
            }`}
          >
            Sous-services ({subServices.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('familles')}
            className={`px-4 py-2 text-xs font-bold rounded-md cursor-pointer ${
              subTab === 'familles' ? 'bg-white text-[#B01E23] shadow-sm' : 'text-[#1A1A1A]/75'
            }`}
          >
            Familles ({families.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (subTab === 'sous-services') {
              setEditingSub({
                famille_id: filterFamId !== 'toutes' ? filterFamId : families[0]?.id,
                nom: '',
                description: '',
                options: [],
                usages: ['Entreprises'],
                images_ids: medias[0] ? [medias[0].id] : [],
                publie: false,
              });
            } else {
              setEditingFam({
                nom: '',
                pole: 'Marquage et Impression',
                resume: '',
                description_longue: '',
                media_couverture_id: medias[0]?.id ?? null,
                publie: false,
              });
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{subTab === 'sous-services' ? 'Nouveau sous-service' : 'Nouvelle famille'}</span>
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

      {subTab === 'sous-services' ? (
        <div className="bg-white rounded-xl border border-black/10 overflow-hidden">
          <div className="p-4 border-b border-black/8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <label htmlFor="admin-fam-filter" className="text-xs font-bold text-[#1A1A1A]">
                Filtrer par famille :
              </label>
              <select
                id="admin-fam-filter"
                value={filterFamId}
                onChange={(e) => setFilterFamId(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-md border border-black/15 bg-white"
              >
                <option value="toutes">Toutes les familles ({subServices.length})</option>
                {families.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nom} ({f.sous_services_count})
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-[#1A1A1A]/60">
              Glissez-déposez les lignes ou utilisez les flèches pour réordonner.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F3F3] text-[#1A1A1A]/75 uppercase">
                <tr>
                  <th className="py-3 px-4">Ordre</th>
                  <th className="py-3 px-4">Sous-service</th>
                  <th className="py-3 px-4">Famille</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/8">
                {displayedSubs.map((sub, idx) => (
                  <tr
                    key={sub.id}
                    draggable
                    onDragStart={() => setDraggedId(sub.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOnSub(sub.id)}
                    className="hover:bg-[#F4F3F3]/60"
                  >
                    <td className="py-2.5 px-4 tabular-nums">
                      <div className="inline-flex items-center gap-1">
                        <span className="font-mono-tabular w-6">{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => moveSubOrder(idx, -1)}
                          aria-label={`Monter ${sub.nom}`}
                          className="p-1 hover:bg-black/10 rounded cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSubOrder(idx, 1)}
                          aria-label={`Descendre ${sub.nom}`}
                          className="p-1 hover:bg-black/10 rounded cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-[#1A1A1A]">{sub.nom}</td>
                    <td className="py-2.5 px-4 text-[#1A1A1A]/70">{sub.famille_nom}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded font-semibold ${
                          sub.publie
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {sub.publie ? 'Publié' : 'Brouillon'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewSub(sub)}
                          aria-label={`Prévisualiser ${sub.nom}`}
                          className="p-1.5 rounded hover:bg-black/10 text-[#1A1A1A] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSubPublish(sub)}
                          aria-label={sub.publie ? `Dépublier ${sub.nom}` : `Publier ${sub.nom}`}
                          className="p-1.5 rounded hover:bg-black/10 text-[#1A1A1A] cursor-pointer"
                        >
                          {sub.publie ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-[#B01E23]" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSub(sub)}
                          aria-label={`Modifier ${sub.nom}`}
                          className="p-1.5 rounded hover:bg-black/10 text-[#1A1A1A] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {confirmDeleteSubId === sub.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => deleteSub(sub)}
                              className="px-2 py-1 text-[11px] font-bold bg-[#B01E23] text-white rounded cursor-pointer"
                            >
                              Confirmer
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSubId(null)}
                              className="px-2 py-1 text-[11px] font-semibold bg-[#F4F3F3] rounded cursor-pointer"
                            >
                              Non
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSubId(sub.id)}
                            aria-label={`Supprimer ${sub.nom}`}
                            className="p-1.5 rounded hover:bg-[#B01E23]/10 text-[#B01E23] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {families.map((fam) => (
            <div key={fam.id} className="bg-white rounded-xl border border-black/10 p-5 flex gap-4">
              <div className="w-24 h-24 rounded-lg overflow-hidden bg-[#F4F3F3] shrink-0">
                <ResilientImage src={fam.media_couverture?.url} alt={fam.nom} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#B01E23]">{fam.pole}</span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${fam.publie ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                    {fam.publie ? 'Publié' : 'Brouillon'}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#1A1A1A] mt-1">{fam.nom}</h3>
                <p className="text-xs text-[#1A1A1A]/70 line-clamp-2 mt-1">{fam.resume}</p>
                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingFam(fam)}
                    className="text-xs font-semibold text-[#1A1A1A] hover:text-[#B01E23] cursor-pointer"
                  >
                    Modifier
                  </button>
                  {confirmDeleteFamId === fam.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => deleteFam(fam)}
                        className="px-2.5 py-1 text-[11px] font-bold bg-[#B01E23] text-white rounded cursor-pointer"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteFamId(null)}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-[#F4F3F3] rounded cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteFamId(fam.id)}
                      className="text-xs font-semibold text-[#B01E23] hover:underline cursor-pointer"
                    >
                      Supprimer
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modale d'édition Sous-service */}
      {editingSub && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#1A1A1A]">
                {editingSub.id ? `Modifier : ${editingSub.nom}` : 'Créer un sous-service'}
              </h2>
              <button type="button" onClick={() => setEditingSub(null)} aria-label="Fermer" className="p-2 hover:bg-[#F4F3F3] rounded-md cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveSubForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Famille parente</label>
                  <select
                    value={editingSub.famille_id || ''}
                    onChange={(e) => setEditingSub({ ...editingSub, famille_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                  >
                    {families.map((f) => (
                      <option key={f.id} value={f.id}>{f.nom}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Nom exact</label>
                  <input
                    type="text"
                    required
                    value={editingSub.nom || ''}
                    onChange={(e) => setEditingSub({ ...editingSub, nom: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Description (3 à 5 phrases)</label>
                <textarea
                  rows={4}
                  required
                  value={editingSub.description || ''}
                  onChange={(e) => setEditingSub({ ...editingSub, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Image principale (Médiathèque)</label>
                <select
                  value={editingSub.images_ids?.[0] || ''}
                  onChange={(e) =>
                    setEditingSub({ ...editingSub, images_ids: e.target.value ? [e.target.value] : [] })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                >
                  <option value="">— Choisir un média —</option>
                  {medias.map((m) => (
                    <option key={m.id} value={m.id}>{m.nom_fichier}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1.5">Usages / Cibles</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {['Entreprises', 'Événements', 'Cadeaux', 'Fidélisation', 'Formations'].map((usage) => {
                    const active = (editingSub.usages ?? []).includes(usage);
                    return (
                      <button
                        key={usage}
                        type="button"
                        onClick={() => {
                          const current = editingSub.usages ?? [];
                          const next = active
                            ? current.filter((u) => u !== usage)
                            : [...current, usage];
                          setEditingSub({ ...editingSub, usages: next });
                        }}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md border whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#B01E23] text-white border-[#B01E23]'
                            : 'bg-[#F4F3F3] text-[#1A1A1A] border-black/10'
                        }`}
                      >
                        {usage}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={(editingSub.usages ?? []).join(',')}
                  onChange={(e) =>
                    setEditingSub({
                      ...editingSub,
                      usages: e.target.value.split(','),
                    })
                  }
                  placeholder="Entreprises, Événements..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-black/15"
                />
              </div>

              <div className="space-y-2.5 pt-2 border-t border-black/8">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-[#1A1A1A]">
                    Options & caractéristiques ({(editingSub.options ?? []).length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingSub({
                        ...editingSub,
                        options: [...(editingSub.options ?? []), { label: '', valeurs: ['Standard'] }],
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-[#F4F3F3] hover:bg-black/10 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter une option</span>
                  </button>
                </div>

                {(editingSub.options ?? []).map((opt, optIdx) => (
                  <div key={optIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#F4F3F3]/60 p-2.5 rounded-lg border border-black/8">
                    <input
                      type="text"
                      required
                      value={opt.label}
                      onChange={(e) => {
                        const next = [...(editingSub.options ?? [])];
                        next[optIdx] = { ...opt, label: e.target.value };
                        setEditingSub({ ...editingSub, options: next });
                      }}
                      placeholder="Ex: Matières"
                      aria-label={`Libellé de l'option ${optIdx + 1}`}
                      className="sm:col-span-4 px-2.5 py-1.5 text-xs rounded border border-black/15 bg-white"
                    />
                    <input
                      type="text"
                      required
                      value={opt.valeurs.join(',')}
                      onChange={(e) => {
                        const next = [...(editingSub.options ?? [])];
                        next[optIdx] = {
                          ...opt,
                          valeurs: e.target.value.split(','),
                        };
                        setEditingSub({ ...editingSub, options: next });
                      }}
                      placeholder="Valeurs séparées par des virgules"
                      aria-label={`Valeurs de l'option ${optIdx + 1}`}
                      className="sm:col-span-7 px-2.5 py-1.5 text-xs rounded border border-black/15 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = (editingSub.options ?? []).filter((_, idx) => idx !== optIdx);
                        setEditingSub({ ...editingSub, options: next });
                      }}
                      aria-label={`Supprimer l'option ${optIdx + 1}`}
                      className="sm:col-span-1 p-1.5 text-[#B01E23] hover:bg-[#B01E23]/10 rounded justify-self-end cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingSub.publie)}
                  onChange={(e) => setEditingSub({ ...editingSub, publie: e.target.checked })}
                />
                <span>Publier immédiatement sur le site public</span>
              </label>

              <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-black/10">
                <button
                  type="button"
                  onClick={() => setPreviewSub(editingSub)}
                  className="px-4 py-2.5 text-xs font-bold bg-[#F4F3F3] text-[#1A1A1A] rounded-md cursor-pointer"
                >
                  Prévisualiser
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold bg-[#B01E23] text-white rounded-md cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modale d'édition Famille */}
      {editingFam && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#1A1A1A]">
                {editingFam.id ? `Modifier : ${editingFam.nom}` : 'Nouvelle famille'}
              </h2>
              <button type="button" onClick={() => setEditingFam(null)} aria-label="Fermer" className="p-2 hover:bg-[#F4F3F3] rounded-md cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveFamForm} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Nom de la famille</label>
                <input
                  type="text"
                  required
                  value={editingFam.nom || ''}
                  onChange={(e) => setEditingFam({ ...editingFam, nom: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Pôle</label>
                <select
                  value={editingFam.pole || 'Marquage et Impression'}
                  onChange={(e) => setEditingFam({ ...editingFam, pole: e.target.value as PoleType })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                >
                  <option value="Création et Design">Création et Design</option>
                  <option value="Marquage et Impression">Marquage et Impression</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Résumé court</label>
                <input
                  type="text"
                  required
                  value={editingFam.resume || ''}
                  onChange={(e) => setEditingFam({ ...editingFam, resume: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Description longue</label>
                <textarea
                  rows={3}
                  required
                  value={editingFam.description_longue || ''}
                  onChange={(e) => setEditingFam({ ...editingFam, description_longue: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Image de couverture</label>
                <select
                  value={editingFam.media_couverture_id || ''}
                  onChange={(e) => setEditingFam({ ...editingFam, media_couverture_id: e.target.value || null })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-black/15"
                >
                  <option value="">— Aucune —</option>
                  {medias.map((m) => (
                    <option key={m.id} value={m.id}>{m.nom_fichier}</option>
                  ))}
                </select>
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingFam.publie)}
                  onChange={(e) => setEditingFam({ ...editingFam, publie: e.target.checked })}
                />
                <span>Publiée sur le site public</span>
              </label>
              <div className="flex justify-end gap-3 pt-4 border-t border-black/10">
                <button type="submit" className="px-5 py-2.5 text-xs font-bold bg-[#B01E23] text-white rounded-md cursor-pointer">
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prévisualisation fidèle avant publication (§6.3) */}
      {previewSub && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
                Aperçu rendu public
              </span>
              <button type="button" onClick={() => setPreviewSub(null)} aria-label="Fermer l'aperçu" className="p-1.5 hover:bg-[#F4F3F3] rounded-md cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="font-display text-2xl font-extrabold text-[#1A1A1A]">{previewSub.nom}</h3>
            <p className="text-sm text-[#1A1A1A]/80 leading-relaxed">{previewSub.description}</p>
            <div className="pt-4">
              <span className="inline-block px-5 py-2.5 text-xs font-bold text-white bg-[#B01E23] rounded-md">
                Demander un devis pour ce service
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
