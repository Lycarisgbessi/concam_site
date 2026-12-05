import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bot,
  FileText,
  Film,
  Image as ImageIcon,
  Layers,
  MessageSquare,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { ResilientImage } from '../../components/ConcamMotifs';

interface DashboardData {
  stats: {
    newMessages: number;
    totalMessages: number;
    publishedFamilies: number;
    totalFamilies: number;
    publishedServices: number;
    totalServices: number;
    publishedGallery: number;
    totalMedia: number;
    activeChatbotQas?: number;
    totalChatbotQas?: number;
    chatbotEnabled?: boolean;
  };
  recentMedia: Array<{ id: string; type: string; url: string; nom_fichier: string; texte_alternatif: string }>;
  recentMessages: Array<{
    id: string;
    nom: string;
    organisation: string;
    famille_service: string;
    sujet: string;
    statut: string;
    created_at: string;
  }>;
  recentAudit: Array<{
    id: string;
    utilisateur_nom: string;
    action: string;
    entite: string;
    created_at: string;
  }>;
}

export function AdminOverviewModule({
  onNavigate,
}: {
  onNavigate: (tab: string) => void;
}) {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    apiFetch<DashboardData>('/api/admin/dashboard')
      .then(setData)
      .catch(() => {});
  }, []);

  if (!data) {
    return <div className="h-48 bg-white rounded-xl border border-black/10 animate-pulse" />;
  }

  const cards = [
    {
      label: 'Messages reçus',
      value: `${data.stats.newMessages} nouveaux / ${data.stats.totalMessages}`,
      icon: MessageSquare,
      action: () => onNavigate('messagerie'),
      cta: 'Ouvrir la messagerie',
    },
    {
      label: 'Services publiés',
      value: `${data.stats.publishedServices} / ${data.stats.totalServices} fiches`,
      icon: Layers,
      action: () => onNavigate('services'),
      cta: 'Gérer les services',
    },
    {
      label: 'Galerie & Médias',
      value: `${data.stats.publishedGallery} visuels · ${data.stats.totalMedia} médias`,
      icon: ImageIcon,
      action: () => onNavigate('galerie'),
      cta: 'Ajouter à la galerie',
    },
    {
      label: 'Vidéos & Carrousels',
      value: 'Carrousels · Parallaxe · Flanc droit',
      icon: Film,
      action: () => onNavigate('vitrine'),
      cta: 'Configurer les vitrines',
    },
    {
      label: 'Chatbot & FAQ',
      value: `${data.stats.activeChatbotQas ?? 0} / ${data.stats.totalChatbotQas ?? 0} Q&R actives`,
      icon: Bot,
      action: () => onNavigate('chatbot'),
      cta: 'Alimenter le chatbot',
    },
    {
      label: 'Pages éditoriales',
      value: '6 pages administrables',
      icon: FileText,
      action: () => onNavigate('pages'),
      cta: 'Éditer les contenus',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-xl border border-black/10 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[#1A1A1A]/60 text-xs font-semibold">
                  <span>{c.label}</span>
                  <Icon className="w-4 h-4 text-[#B01E23]" strokeWidth={1.5} />
                </div>
                <p className="mt-2 font-display text-lg font-extrabold text-[#1A1A1A] tabular-nums">
                  {c.value}
                </p>
              </div>
              <button
                type="button"
                onClick={c.action}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#B01E23] hover:text-[#7A1A1E] cursor-pointer"
              >
                <span>{c.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-xl border border-black/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#1A1A1A]">
              Dernières demandes de devis
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('messagerie')}
              className="text-xs font-semibold text-[#B01E23] hover:underline cursor-pointer"
            >
              Tout voir
            </button>
          </div>
          {data.recentMessages.length === 0 ? (
            <p className="text-sm text-[#1A1A1A]/60 py-6">Aucun message reçu pour le moment.</p>
          ) : (
            <div className="divide-y divide-black/8">
              {data.recentMessages.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1A1A1A] truncate">
                      {m.nom} {m.organisation ? `— ${m.organisation}` : ''}
                    </p>
                    <p className="text-xs text-[#1A1A1A]/65 truncate">
                      {m.famille_service} · {m.sujet}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#F4F3F3] text-[#1A1A1A] shrink-0">
                    {m.statut}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-black/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#1A1A1A]">
              Derniers médias ajoutés
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('mediatheque')}
              className="text-xs font-semibold text-[#B01E23] hover:underline cursor-pointer"
            >
              Médiathèque
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {data.recentMedia.map((m) => (
              <div key={m.id} className="relative aspect-square rounded-lg overflow-hidden bg-[#1A1A1A] border border-black/10">
                {m.type === 'video' ? (
                  <>
                    <video
                      src={m.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[10px] font-bold uppercase">
                      Vidéo
                    </span>
                  </>
                ) : (
                  <ResilientImage src={m.url} alt={m.texte_alternatif} className="w-full h-full object-cover" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

