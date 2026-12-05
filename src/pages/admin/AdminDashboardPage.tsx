import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bot,
  FileText,
  Film,
  FolderOpen,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Shield,
  X,
} from 'lucide-react';
import { apiFetch, setAdminBearerToken } from '../../lib/api';
import { ConcamLogo } from '../../components/ConcamMotifs';
import { AdminAuthPanel } from './AdminAuthPanel';
import { AdminOverviewModule } from './AdminOverviewModule';
import { AdminServicesModule } from './AdminServicesModule';
import { AdminGalleryModule } from './AdminGalleryModule';
import { AdminContactSettingsModule } from './AdminContactSettingsModule';
import { AdminPagesModule } from './AdminPagesModule';
import { AdminMessagesModule } from './AdminMessagesModule';
import { AdminMediaModule } from './AdminMediaModule';
import { AdminAuditModule } from './AdminAuditModule';
import { AdminUsersModule } from './AdminUsersModule';
import { AdminVitrineMediaModule } from './AdminVitrineMediaModule';
import { AdminChatbotModule } from './AdminChatbotModule';
import type { AdminUser } from '../../types';

type AdminTabId =
  | 'overview'
  | 'vitrine'
  | 'chatbot'
  | 'services'
  | 'galerie'
  | 'contact-settings'
  | 'pages'
  | 'messagerie'
  | 'mediatheque'
  | 'audit'
  | 'users';

const NAV_ITEMS: Array<{
  id: AdminTabId;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
}> = [
  { id: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: 'vitrine', label: 'Vidéos & Carrousels', icon: Film },
  { id: 'chatbot', label: 'Chatbot & FAQ', icon: Bot },
  { id: 'services', label: 'Services & Familles', icon: Layers },
  { id: 'galerie', label: 'Galerie & Albums', icon: ImageIcon },
  { id: 'contact-settings', label: 'Page Contact', icon: MapPin },
  { id: 'pages', label: 'Contenus éditoriaux', icon: FileText },
  { id: 'messagerie', label: 'Messagerie', icon: MessageSquare },
  { id: 'mediatheque', label: 'Médiathèque', icon: FolderOpen },
  { id: 'audit', label: "Journal d'audit", icon: History },
  { id: 'users', label: 'Utilisateurs & Rôles', icon: Shield, adminOnly: true },
];

export function AdminDashboardPage({ onDataChanged }: { onDataChanged: () => void }) {
  const [loading, setLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [requiresPasscode, setRequiresPasscode] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const checkAuth = async () => {
    try {
      const status = await apiFetch<{
        needsSetup: boolean;
        requiresPasscode: boolean;
        authenticated: boolean;
        user: AdminUser | null;
      }>('/api/admin/auth/status');
      setNeedsSetup(status.needsSetup);
      setRequiresPasscode(status.requiresPasscode);
      setUser(status.authenticated ? status.user : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Administration — Agence CONCAM';
    checkAuth();
  }, []);

  const handleLogout = async () => {
    await apiFetch('/api/admin/deconnexion', { method: 'POST' }).catch(() => {});
    setAdminBearerToken(null);
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F3F3] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#B01E23] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <AdminAuthPanel
        needsSetup={needsSetup}
        requiresPasscode={requiresPasscode}
        onSuccess={(authenticatedUser) => {
          setNeedsSetup(false);
          setUser(authenticatedUser);
        }}
      />
    );
  }

  const visibleItems = NAV_ITEMS.filter((it) => !it.adminOnly || user.role === 'admin');
  const currentItem = visibleItems.find((it) => it.id === activeTab) ?? visibleItems[0];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <ConcamLogo variant="inverse" />
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Fermer le menu"
          className="lg:hidden p-1.5 text-white/80 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Modules d'administration">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                active
                  ? 'bg-[#B01E23] text-white'
                  : 'text-white/75 hover:text-white hover:bg-white/8'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="px-2">
          <p className="text-xs font-bold text-white truncate">{user.nom}</p>
          <p className="text-[11px] text-white/60 uppercase tracking-wider">
            {user.role === 'admin' ? 'Administrateur' : 'Éditeur'}
          </p>
        </div>
        <Link
          to="/"
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-white/80 hover:text-white bg-white/8 rounded-md"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voir le site public</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-white/80 hover:text-white hover:bg-[#B01E23]/40 rounded-md cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F3F3] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-[#1A1A1A] text-white shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-[#1A1A1A] text-white h-full shadow-2xl">
            {renderSidebarContent()}
          </div>
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-black/8 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Ouvrir le menu d'administration"
              className="lg:hidden p-2 rounded-md bg-[#F4F3F3] text-[#1A1A1A] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#B01E23]">
                Administration · Agence CONCAM
              </p>
              <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#1A1A1A]">
                {currentItem.label}
              </h1>
            </div>
          </div>

          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A]/75 hover:text-[#B01E23]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Site public</span>
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto">
          {activeTab === 'overview' && (
            <AdminOverviewModule onNavigate={(tab) => setActiveTab(tab as AdminTabId)} />
          )}
          {activeTab === 'vitrine' && (
            <AdminVitrineMediaModule onDataChanged={onDataChanged} />
          )}
          {activeTab === 'chatbot' && <AdminChatbotModule onDataChanged={onDataChanged} />}
          {activeTab === 'services' && <AdminServicesModule onDataChanged={onDataChanged} />}
          {activeTab === 'galerie' && <AdminGalleryModule />}
          {activeTab === 'contact-settings' && (
            <AdminContactSettingsModule onDataChanged={onDataChanged} />
          )}
          {activeTab === 'pages' && <AdminPagesModule onDataChanged={onDataChanged} />}
          {activeTab === 'messagerie' && <AdminMessagesModule />}
          {activeTab === 'mediatheque' && <AdminMediaModule />}
          {activeTab === 'audit' && <AdminAuditModule />}
          {activeTab === 'users' && user.role === 'admin' && (
            <AdminUsersModule currentUserId={user.id} />
          )}
        </main>
      </div>
    </div>
  );
}
