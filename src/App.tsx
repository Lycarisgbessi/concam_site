import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { apiFetch } from './lib/api';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ConsentBanner } from './components/ConsentBanner';
import { ConcamChatbot } from './components/ConcamChatbot';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesIndexPage } from './pages/ServicesIndexPage';
import { ServiceFamilyPage } from './pages/ServiceFamilyPage';
import { SubServiceDetailPage } from './pages/SubServiceDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import type {
  ChatbotConfig,
  ContactParameters,
  FamilleService,
  MediaAsset,
  VitrineExperienceConfig,
} from './types';

function ScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const [families, setFamilies] = useState<FamilleService[]>([]);
  const [contact, setContact] = useState<ContactParameters | null>(null);
  const [vitrine, setVitrine] = useState<VitrineExperienceConfig | null>(null);
  const [vitrineMediaMap, setVitrineMediaMap] = useState<Record<string, MediaAsset>>({});
  const [chatbotConfig, setChatbotConfig] = useState<ChatbotConfig | null>(null);

  const loadPublicConfig = useCallback(async () => {
    try {
      const [sRes, pRes, vRes, cRes] = await Promise.all([
        apiFetch<{ families: FamilleService[] }>('/api/services'),
        apiFetch<{ contact: ContactParameters }>('/api/parametres'),
        apiFetch<{ config: VitrineExperienceConfig; mediaMap: Record<string, MediaAsset> }>(
          '/api/vitrine',
        ),
        apiFetch<{ config: ChatbotConfig }>('/api/chatbot'),
      ]);
      setFamilies(sRes.families);
      setContact(pRes.contact);
      setVitrine(vRes.config);
      setVitrineMediaMap(vRes.mediaMap ?? {});
      setChatbotConfig(cRes.config ?? null);
    } catch {
      // Initial fallback handled cleanly by page components
    }
  }, []);

  useEffect(() => {
    loadPublicConfig();
  }, [loadPublicConfig]);

  return (
    <>
      <ScrollHandler />
      {isAdminRoute ? (
        <Routes>
          <Route
            path="/admin/*"
            element={<AdminDashboardPage onDataChanged={loadPublicConfig} />}
          />
        </Routes>
      ) : (
        <div className="min-h-screen flex flex-col bg-white text-[#1A1A1A]">
          <Header families={families} />
          <div className="flex-1">
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    families={families}
                    contact={contact}
                    vitrine={vitrine}
                    vitrineMediaMap={vitrineMediaMap}
                  />
                }
              />
              <Route
                path="/a-propos"
                element={<AboutPage vitrine={vitrine} vitrineMediaMap={vitrineMediaMap} />}
              />
              <Route
                path="/services"
                element={
                  <ServicesIndexPage
                    families={families}
                    vitrine={vitrine}
                    vitrineMediaMap={vitrineMediaMap}
                  />
                }
              />
              <Route
                path="/services/:familleSlug"
                element={
                  <ServiceFamilyPage vitrine={vitrine} vitrineMediaMap={vitrineMediaMap} />
                }
              />
              <Route
                path="/services/:familleSlug/:sousServiceSlug"
                element={
                  <SubServiceDetailPage
                    contact={contact}
                    vitrine={vitrine}
                    vitrineMediaMap={vitrineMediaMap}
                  />
                }
              />
              <Route
                path="/galerie"
                element={<GalleryPage vitrine={vitrine} vitrineMediaMap={vitrineMediaMap} />}
              />
              <Route
                path="/contact"
                element={
                  <ContactPage
                    families={families}
                    contact={contact}
                    vitrine={vitrine}
                    vitrineMediaMap={vitrineMediaMap}
                  />
                }
              />
              <Route path="/mentions-legales" element={<LegalPage contact={contact} />} />
              <Route path="/404" element={<NotFoundPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
          <Footer families={families} contact={contact} />
          <ConsentBanner />
          <ConcamChatbot config={chatbotConfig} />
        </div>
      )}
    </>
  );
}
