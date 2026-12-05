import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Film,
  Layers,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { ResilientImage } from '../../components/ConcamMotifs';
import type { MediaAsset, VitrineExperienceConfig } from '../../types';

const CAROUSEL_PAGE_LABELS: Array<{ key: string; label: string }> = [
  { key: 'accueil', label: 'Page d’accueil' },
  { key: 'services', label: 'Services (Index, Familles & Fiches)' },
  { key: 'a-propos', label: 'À propos' },
  { key: 'galerie', label: 'Galerie' },
  { key: 'contact', label: 'Contact' },
];

export function AdminVitrineMediaModule({ onDataChanged }: { onDataChanged: () => void }) {
  const [config, setConfig] = useState<VitrineExperienceConfig | null>(null);
  const [medias, setMedias] = useState<MediaAsset[]>([]);
  const [activeCarouselKey, setActiveCarouselKey] = useState('services');
  const [carouselAddMediaId, setCarouselAddMediaId] = useState('');
  const [dockAddMediaIds, setDockAddMediaIds] = useState<Record<string, string>>({});

  // Direct quick upload form
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadAlt, setUploadAlt] = useState('');
  const [uploadTarget, setUploadTarget] = useState('dock:accueil_services');
  const [uploading, setUploading] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAll = async () => {
    const [vRes, mRes] = await Promise.all([
      apiFetch<{ config: VitrineExperienceConfig }>('/api/admin/vitrine'),
      apiFetch<{ medias: MediaAsset[] }>('/api/admin/medias'),
    ]);
    setConfig(vRes.config);
    setMedias(mRes.medias);
  };

  useEffect(() => {
    loadAll().catch((e) => setError(e instanceof Error ? e.message : 'Erreur de chargement.'));
  }, []);

  const mediaById = useMemo(() => {
    const map: Record<string, MediaAsset> = {};
    for (const m of medias) map[m.id] = m;
    return map;
  }, [medias]);

  const videoMedias = useMemo(() => medias.filter((m) => m.type === 'video'), [medias]);

  const persistVitrine = async (nextConfig: VitrineExperienceConfig, successMessage: string) => {
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      const res = await apiFetch<{ config: VitrineExperienceConfig }>('/api/admin/vitrine', {
        method: 'PATCH',
        body: JSON.stringify(nextConfig),
      });
      setConfig(res.config);
      setNotice(successMessage);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de l’enregistrement.');
    } finally {
      setSaving(false);
    }
  };

  const handleDirectUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !config) {
      setError('Veuillez sélectionner un fichier vidéo (MP4/WebM) ou image.');
      return;
    }
    setError(null);
    setNotice(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      fd.append('nom_fichier', uploadFile.name);
      fd.append(
        'texte_alternatif',
        uploadAlt.trim() || uploadTitle.trim() || uploadFile.name,
      );
      const uploaded = await apiFetch<{ media: MediaAsset }>('/api/admin/medias', {
        method: 'POST',
        body: fd,
      });

      const created = uploaded.media;
      setMedias((prev) => [created, ...prev]);

      // Optionally assign immediately to chosen placement & save
      let updatedConfig = config;
      if (uploadTarget.startsWith('dock:')) {
        const placement = uploadTarget.replace('dock:', '') as 'accueil_services' | 'accueil_poles';
        updatedConfig = {
          ...config,
          portrait_docks: config.portrait_docks.map((dock) =>
            dock.placement === placement
              ? {
                  ...dock,
                  actif: true,
                  videos: [
                    ...dock.videos,
                    {
                      id: `pv-${Date.now()}`,
                      media_id: created.id,
                      titre: uploadTitle.trim() || created.nom_fichier,
                      sous_titre: uploadAlt.trim() || 'Vidéo motion design CONCAM',
                    },
                  ],
                }
              : dock,
          ),
        };
      } else if (uploadTarget.startsWith('parallax:') && created.type === 'video') {
        const placement = uploadTarget.replace('parallax:', '') as
          | 'accueil_milieu'
          | 'services_bandeau';
        updatedConfig = {
          ...config,
          parallax_videos: config.parallax_videos.map((px) =>
            px.placement === placement ? { ...px, actif: true, media_id: created.id } : px,
          ),
        };
      } else if (uploadTarget.startsWith('carousel:')) {
        const pageKey = uploadTarget.replace('carousel:', '');
        const existing = config.hero_carousels[pageKey] ?? {
          mode: 'balayage' as const,
          interval_ms: 4200,
          media_ids: [],
        };
        updatedConfig = {
          ...config,
          hero_carousels: {
            ...config.hero_carousels,
            [pageKey]: {
              ...existing,
              media_ids: [...existing.media_ids, created.id],
            },
          },
        };
      }

      if (updatedConfig !== config) {
        await persistVitrine(
          updatedConfig,
          `Média « ${created.nom_fichier} » téléversé et ajouté directement à l'emplacement sélectionné.`,
        );
      } else {
        setNotice(`Média « ${created.nom_fichier} » ajouté à la médiathèque.`);
      }

      setUploadFile(null);
      setUploadTitle('');
      setUploadAlt('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du téléversement.');
    } finally {
      setUploading(false);
    }
  };

  if (!config) {
    return <div className="h-64 bg-white rounded-xl border border-black/10 animate-pulse" />;
  }

  const currentCarousel = config.hero_carousels[activeCarouselKey] ?? {
    mode: 'balayage' as const,
    interval_ms: 4200,
    media_ids: [],
  };

  const updateCarousel = (patch: Partial<typeof currentCarousel>) => {
    setConfig({
      ...config,
      hero_carousels: {
        ...config.hero_carousels,
        [activeCarouselKey]: {
          ...currentCarousel,
          ...patch,
        },
      },
    });
  };

  const moveCarouselSlide = (idx: number, delta: -1 | 1) => {
    const arr = [...currentCarousel.media_ids];
    const target = idx + delta;
    if (target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    updateCarousel({ media_ids: arr });
  };

  const moveDockVideo = (dockId: string, idx: number, delta: -1 | 1) => {
    setConfig({
      ...config,
      portrait_docks: config.portrait_docks.map((d) => {
        if (d.id !== dockId) return d;
        const arr = [...d.videos];
        const target = idx + delta;
        if (target < 0 || target >= arr.length) return d;
        [arr[idx], arr[target]] = [arr[target], arr[idx]];
        return { ...d, videos: arr };
      }),
    });
  };

  return (
    <div className="space-y-8">
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-[#B01E23]/10 border border-[#B01E23] p-3.5 text-xs font-semibold text-[#7A1A1E]"
        >
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-300 p-3.5 text-xs font-semibold text-emerald-800">
          {notice}
        </div>
      )}

      {/* 1. TÉLÉVERSEMENT DIRECT DE VIDÉOS / VISUELS */}
      <form
        onSubmit={handleDirectUpload}
        className="bg-white rounded-xl border border-black/10 p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#B01E23]/10 text-[#B01E23] flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#1A1A1A]">
                Importer une nouvelle vidéo motion design ou un visuel
              </h2>
              <p className="text-xs text-[#1A1A1A]/65">
                Formats acceptés : MP4, WebM (≤ 100 Mo) · JPG, PNG, WebP (≤ 25 Mo). Assignation immédiate possible.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#F4F3F3] hover:bg-black/10 text-[#1A1A1A] rounded-md cursor-pointer">
            <Film className="w-4 h-4 text-[#B01E23]" />
            <span>{uploadFile ? uploadFile.name : 'Choisir un fichier vidéo / image'}</span>
            <input
              type="file"
              accept="video/mp4,video/webm,image/jpeg,image/png,image/webp,image/svg+xml"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setUploadFile(f);
                if (f && !uploadTitle) setUploadTitle(f.name.replace(/\.[^.]+$/, ''));
              }}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="vitrine-up-title" className="block text-xs font-bold uppercase mb-1">
              Titre de la vidéo / du visuel
            </label>
            <input
              id="vitrine-up-title"
              type="text"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
              placeholder="Ex: Motion Design Marquage 2026"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
          <div>
            <label htmlFor="vitrine-up-alt" className="block text-xs font-bold uppercase mb-1">
              Description / Texte alternatif *
            </label>
            <input
              id="vitrine-up-alt"
              type="text"
              value={uploadAlt}
              onChange={(e) => setUploadAlt(e.target.value)}
              placeholder="Ex: Capsule verticale présentation objets publicitaires"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15"
            />
          </div>
          <div>
            <label htmlFor="vitrine-up-target" className="block text-xs font-bold uppercase mb-1">
              Destination immédiate
            </label>
            <select
              id="vitrine-up-target"
              value={uploadTarget}
              onChange={(e) => setUploadTarget(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15 bg-white"
            >
              <option value="dock:accueil_services">
                Flanc droit Accueil — Section Services (portrait)
              </option>
              <option value="dock:accueil_poles">
                Flanc droit Accueil — Section Deux Pôles (portrait)
              </option>
              <option value="parallax:accueil_milieu">
                Vidéo Parallaxe — Page d’accueil
              </option>
              <option value="parallax:services_bandeau">
                Vidéo Parallaxe — Page Services
              </option>
              <option value="carousel:services">
                Carrousel Bandeau — Pages Services
              </option>
              <option value="carousel:accueil">
                Carrousel Bandeau — Page d’accueil
              </option>
              <option value="mediatheque">Médiathèque uniquement</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1A1A1A] hover:bg-[#B01E23] rounded-md transition-colors cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Téléversement en cours...' : 'Téléverser et ajouter'}</span>
        </button>
      </form>

      {/* 2. VIDÉOS PORTRAITS MOTION DESIGN SUR LE FLANC DROIT (ACCUEIL) */}
      <section className="bg-white rounded-xl border border-black/10 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/8 pb-4">
          <div className="flex items-center gap-2.5">
            <Film className="w-5 h-5 text-[#B01E23]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
                Vidéos portraits sur le flanc droit (Page d’accueil)
              </h2>
              <p className="text-xs text-[#1A1A1A]/65">
                Les vidéos entrent par la droite au défilement en resserrant harmonieusement le contenu, se succèdent dans l’ordre ci-dessous, puis se rangent automatiquement.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => persistVitrine(config, 'Vitrine vidéo et carrousels enregistrés.')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Enregistrement...' : 'Enregistrer tout'}</span>
          </button>
        </div>

        <div className="space-y-6">
          {config.portrait_docks.map((dock) => {
            const selectedNewVideoId = dockAddMediaIds[dock.id] ?? (videoMedias[0]?.id || '');
            const sectionLabel =
              dock.placement === 'accueil_services'
                ? 'Emplacement 1 : Flanc droit — Grille des 7 Services'
                : 'Emplacement 2 : Flanc droit — Section Deux Pôles';

            return (
              <div
                key={dock.id}
                className="rounded-xl border border-black/10 bg-[#F4F3F3]/60 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h3 className="font-display text-base font-bold text-[#1A1A1A]">
                    {sectionLabel}
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={dock.actif}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            portrait_docks: config.portrait_docks.map((d) =>
                              d.id === dock.id ? { ...d, actif: e.target.checked } : d,
                            ),
                          })
                        }
                        className="accent-[#B01E23]"
                      />
                      <span>Actif</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={dock.auto_retract}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            portrait_docks: config.portrait_docks.map((d) =>
                              d.id === dock.id ? { ...d, auto_retract: e.target.checked } : d,
                            ),
                          })
                        }
                        className="accent-[#B01E23]"
                      />
                      <span>Ranger après lecture</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={dock.loop_playlist}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            portrait_docks: config.portrait_docks.map((d) =>
                              d.id === dock.id ? { ...d, loop_playlist: e.target.checked } : d,
                            ),
                          })
                        }
                        className="accent-[#B01E23]"
                      />
                      <span>Lire en boucle</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1 text-[#1A1A1A]/75">
                    Étiquette du lecteur
                  </label>
                  <input
                    type="text"
                    value={dock.badge}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        portrait_docks: config.portrait_docks.map((d) =>
                          d.id === dock.id ? { ...d, badge: e.target.value } : d,
                        ),
                      })
                    }
                    className="w-full max-w-sm px-3 py-2 text-sm bg-white rounded-lg border border-black/15"
                  />
                </div>

                {/* Playlist sequence */}
                <div className="space-y-3">
                  {dock.videos.length === 0 ? (
                    <p className="text-xs text-[#1A1A1A]/65 bg-white rounded-lg p-4 border border-black/8">
                      Aucune vidéo configurée pour cet emplacement. Ajoutez une vidéo ci-dessous.
                    </p>
                  ) : (
                    dock.videos.map((v, idx) => {
                      const asset = mediaById[v.media_id];
                      return (
                        <div
                          key={`${v.id}-${idx}`}
                          className="bg-white rounded-lg border border-black/10 p-3.5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
                        >
                          <div className="w-16 aspect-[9/16] rounded bg-black overflow-hidden shrink-0">
                            {asset?.url ? (
                              <video
                                src={asset.url}
                                muted
                                preload="metadata"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-white/60">
                                <Film className="w-5 h-5" />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#1A1A1A]/60 mb-1">
                                Séquence #{idx + 1} · Titre
                              </label>
                              <input
                                type="text"
                                value={v.titre}
                                onChange={(e) =>
                                  setConfig({
                                    ...config,
                                    portrait_docks: config.portrait_docks.map((d) =>
                                      d.id === dock.id
                                        ? {
                                            ...d,
                                            videos: d.videos.map((item, i) =>
                                              i === idx ? { ...item, titre: e.target.value } : item,
                                            ),
                                          }
                                        : d,
                                    ),
                                  })
                                }
                                className="w-full px-3 py-1.5 text-sm rounded border border-black/15"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#1A1A1A]/60 mb-1">
                                Sous-titre ({asset?.nom_fichier ?? 'Vidéo'})
                              </label>
                              <input
                                type="text"
                                value={v.sous_titre}
                                onChange={(e) =>
                                  setConfig({
                                    ...config,
                                    portrait_docks: config.portrait_docks.map((d) =>
                                      d.id === dock.id
                                        ? {
                                            ...d,
                                            videos: d.videos.map((item, i) =>
                                              i === idx
                                                ? { ...item, sous_titre: e.target.value }
                                                : item,
                                            ),
                                          }
                                        : d,
                                    ),
                                  })
                                }
                                className="w-full px-3 py-1.5 text-sm rounded border border-black/15"
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveDockVideo(dock.id, idx, -1)}
                              aria-label="Monter la vidéo dans la séquence"
                              className="p-2 rounded bg-[#F4F3F3] hover:bg-black/10 disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === dock.videos.length - 1}
                              onClick={() => moveDockVideo(dock.id, idx, 1)}
                              aria-label="Descendre la vidéo dans la séquence"
                              className="p-2 rounded bg-[#F4F3F3] hover:bg-black/10 disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfig({
                                  ...config,
                                  portrait_docks: config.portrait_docks.map((d) =>
                                    d.id === dock.id
                                      ? { ...d, videos: d.videos.filter((_, i) => i !== idx) }
                                      : d,
                                  ),
                                })
                              }
                              aria-label="Retirer cette vidéo"
                              className="p-2 rounded text-[#B01E23] hover:bg-[#B01E23]/10 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Add existing video to sequence */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <select
                    value={selectedNewVideoId}
                    onChange={(e) =>
                      setDockAddMediaIds((prev) => ({ ...prev, [dock.id]: e.target.value }))
                    }
                    className="flex-1 min-w-[220px] px-3 py-2 text-sm bg-white rounded-lg border border-black/15"
                  >
                    {videoMedias.map((vm) => (
                      <option key={vm.id} value={vm.id}>
                        {vm.nom_fichier} — {vm.texte_alternatif}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedNewVideoId}
                    onClick={() => {
                      const picked = mediaById[selectedNewVideoId];
                      if (!picked) return;
                      setConfig({
                        ...config,
                        portrait_docks: config.portrait_docks.map((d) =>
                          d.id === dock.id
                            ? {
                                ...d,
                                videos: [
                                  ...d.videos,
                                  {
                                    id: `pv-${Date.now()}`,
                                    media_id: picked.id,
                                    titre: picked.nom_fichier.replace(/\.[^.]+$/, ''),
                                    sous_titre: picked.texte_alternatif,
                                  },
                                ],
                              }
                            : d,
                        ),
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#1A1A1A] hover:bg-[#B01E23] rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter à la suite</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. SECTIONS PARALLAXE AVEC VIDÉO EN ARRIÈRE-PLAN */}
      <section className="bg-white rounded-xl border border-black/10 p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-black/8 pb-4">
          <Sparkles className="w-5 h-5 text-[#B01E23]" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
              Sections Parallaxe avec vidéo en arrière-plan
            </h2>
            <p className="text-xs text-[#1A1A1A]/65">
              Choisissez la vidéo animée en arrière-plan et personnalisez les textes d’accroche.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {config.parallax_videos.map((px) => {
            const videoAsset = px.media_id ? mediaById[px.media_id] : undefined;
            return (
              <div key={px.id} className="rounded-xl border border-black/10 bg-[#F4F3F3]/60 p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-sm font-bold text-[#1A1A1A] uppercase tracking-wide">
                    {px.placement === 'accueil_milieu'
                      ? 'Parallaxe — Page d’accueil'
                      : 'Parallaxe — Page Services'}
                  </h3>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={px.actif}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          parallax_videos: config.parallax_videos.map((p) =>
                            p.id === px.id ? { ...p, actif: e.target.checked } : p,
                          ),
                        })
                      }
                      className="accent-[#B01E23]"
                    />
                    <span>Section active</span>
                  </label>
                </div>

                {videoAsset?.url && (
                  <div className="aspect-video rounded-lg overflow-hidden bg-black">
                    <video
                      src={videoAsset.url}
                      controls
                      muted
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">
                    Vidéo d’arrière-plan
                  </label>
                  <select
                    value={px.media_id ?? ''}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        parallax_videos: config.parallax_videos.map((p) =>
                          p.id === px.id ? { ...p, media_id: e.target.value || null } : p,
                        ),
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-white rounded-lg border border-black/15"
                  >
                    {videoMedias.map((vm) => (
                      <option key={vm.id} value={vm.id}>
                        {vm.nom_fichier}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Sur-titre</label>
                  <input
                    type="text"
                    value={px.sur_titre}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        parallax_videos: config.parallax_videos.map((p) =>
                          p.id === px.id ? { ...p, sur_titre: e.target.value } : p,
                        ),
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-white rounded-lg border border-black/15"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Titre principal</label>
                  <input
                    type="text"
                    value={px.titre}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        parallax_videos: config.parallax_videos.map((p) =>
                          p.id === px.id ? { ...p, titre: e.target.value } : p,
                        ),
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-white rounded-lg border border-black/15"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Sous-titre</label>
                  <textarea
                    rows={2}
                    value={px.sous_titre}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        parallax_videos: config.parallax_videos.map((p) =>
                          p.id === px.id ? { ...p, sous_titre: e.target.value } : p,
                        ),
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-white rounded-lg border border-black/15"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">Libellé CTA</label>
                    <input
                      type="text"
                      value={px.cta_label}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          parallax_videos: config.parallax_videos.map((p) =>
                            p.id === px.id ? { ...p, cta_label: e.target.value } : p,
                          ),
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-white rounded-lg border border-black/15"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">Lien CTA</label>
                    <input
                      type="text"
                      value={px.cta_href}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          parallax_videos: config.parallax_videos.map((p) =>
                            p.id === px.id ? { ...p, cta_href: e.target.value } : p,
                          ),
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-white rounded-lg border border-black/15"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. CARROUSELS DES BANDEAUX (HEADERS DÉFILANTS) */}
      <section className="bg-white rounded-xl border border-black/10 p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-black/8 pb-4">
          <Layers className="w-5 h-5 text-[#B01E23]" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
              Carrousels des bandeaux (Headers défilants par page)
            </h2>
            <p className="text-xs text-[#1A1A1A]/65">
              Réglez le mode de transition (balayage horizontal ou fondu), la cadence et l’ordre des images/vidéos de chaque bandeau.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CAROUSEL_PAGE_LABELS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveCarouselKey(tab.key)}
              className={`px-3.5 py-2 text-xs font-bold rounded-md border transition-colors cursor-pointer ${
                activeCarouselKey === tab.key
                  ? 'bg-[#B01E23] text-white border-[#B01E23]'
                  : 'bg-[#F4F3F3] text-[#1A1A1A] border-black/10 hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F4F3F3]/60 p-4 rounded-lg border border-black/8">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Mode de transition</label>
            <select
              value={currentCarousel.mode}
              onChange={(e) =>
                updateCarousel({ mode: e.target.value === 'fondu' ? 'fondu' : 'balayage' })
              }
              className="w-full px-3 py-2 text-sm bg-white rounded-lg border border-black/15"
            >
              <option value="balayage">Balayage horizontal (défilement fluide)</option>
              <option value="fondu">Fondu enchaîné</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Cadence entre diapositives (ms)
            </label>
            <input
              type="number"
              min={2000}
              max={15000}
              step={200}
              value={currentCarousel.interval_ms}
              onChange={(e) =>
                updateCarousel({ interval_ms: Math.max(2000, Number(e.target.value) || 4000) })
              }
              className="w-full px-3 py-2 text-sm bg-white rounded-lg border border-black/15 font-mono-tabular"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentCarousel.media_ids.map((id, idx) => {
            const asset = mediaById[id];
            return (
              <div
                key={`${id}-${idx}`}
                className="rounded-lg border border-black/10 bg-[#F4F3F3] overflow-hidden flex flex-col"
              >
                <div className="aspect-video bg-black/5 overflow-hidden">
                  {asset?.type === 'video' ? (
                    <video
                      src={asset.url}
                      muted
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ResilientImage
                      src={asset?.url}
                      alt={asset?.texte_alternatif || 'Diapositive'}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-3 bg-white flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#1A1A1A] truncate">
                    #{idx + 1} · {asset?.nom_fichier ?? id}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveCarouselSlide(idx, -1)}
                      aria-label="Avancer"
                      className="p-1.5 rounded bg-[#F4F3F3] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === currentCarousel.media_ids.length - 1}
                      onClick={() => moveCarouselSlide(idx, 1)}
                      aria-label="Reculer"
                      className="p-1.5 rounded bg-[#F4F3F3] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateCarousel({
                          media_ids: currentCarousel.media_ids.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Retirer la diapositive"
                      className="p-1.5 rounded text-[#B01E23] hover:bg-[#B01E23]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <select
            value={carouselAddMediaId || medias[0]?.id || ''}
            onChange={(e) => setCarouselAddMediaId(e.target.value)}
            className="flex-1 min-w-[240px] px-3 py-2 text-sm bg-white rounded-lg border border-black/15"
          >
            {medias.map((m) => (
              <option key={m.id} value={m.id}>
                [{m.type.toUpperCase()}] {m.nom_fichier}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              const id = carouselAddMediaId || medias[0]?.id;
              if (!id) return;
              updateCarousel({ media_ids: [...currentCarousel.media_ids, id] });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#1A1A1A] hover:bg-[#B01E23] rounded-md cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter au carrousel</span>
          </button>
        </div>

        <div className="pt-4 border-t border-black/8 flex justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={() => persistVitrine(config, 'Configuration Vitrine, Parallaxe & Carrousels sauvegardée.')}
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer shadow-sm"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Enregistrement...' : 'Enregistrer toutes les modifications'}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
