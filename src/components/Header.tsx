import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, ArrowRight } from 'lucide-react';
import { ConcamLogo, ResilientImage } from './ConcamMotifs';
import type { FamilleService } from '../types';

export function Header({ families }: { families: FamilleService[] }) {
  const location = useLocation();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const megaOpenRef = useRef<boolean>(false);

  const setMegaState = (next: boolean) => {
    megaOpenRef.current = next;
    setMegaOpen(next);
  };

  useEffect(() => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setMegaState(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setMegaState(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, megaOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const openMega = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (!megaOpenRef.current) {
      hoverOpenedAtRef.current = Date.now();
      setMegaState(true);
    }
  };

  const handleTriggerClick = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (megaOpenRef.current && Date.now() - hoverOpenedAtRef.current < 450) {
      return;
    }
    setMegaState(!megaOpenRef.current);
  };

  const scheduleCloseMega = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setMegaState(false), 200);
  };

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-shadow duration-200 border-b ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-black/10 shadow-sm'
            : 'bg-white border-black/8'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark */}
          <Link
            to="/"
            aria-label="Accueil Agence CONCAM"
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B01E23] rounded-sm"
          >
            <ConcamLogo />
          </Link>

          {/* Zone 2: 4 main navigation entries */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#1A1A1A]"
          >
            <Link
              to="/a-propos"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/a-propos')
                  ? 'border-[#B01E23] text-[#B01E23] font-semibold'
                  : 'border-transparent hover:text-[#B01E23]'
              }`}
            >
              À propos
            </Link>

            <div
              className="relative h-16 flex items-center"
              onMouseEnter={openMega}
              onMouseLeave={scheduleCloseMega}
            >
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-haspopup="true"
                onClick={handleTriggerClick}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive('/services')
                    ? 'border-[#B01E23] text-[#B01E23] font-semibold'
                    : 'border-transparent hover:text-[#B01E23]'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    megaOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.5}
                />
              </button>
            </div>

            <Link
              to="/galerie"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/galerie')
                  ? 'border-[#B01E23] text-[#B01E23] font-semibold'
                  : 'border-transparent hover:text-[#B01E23]'
              }`}
            >
              Galerie
            </Link>

            <Link
              to="/contact"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/contact')
                  ? 'border-[#B01E23] text-[#B01E23] font-semibold'
                  : 'border-transparent hover:text-[#B01E23]'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Zone 3: Primary CTA + Mobile trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact?intent=devis"
              className="hidden md:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B01E23]"
            >
              Demander un devis
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#1A1A1A] hover:bg-[#F4F3F3] transition-colors cursor-pointer"
            >
              <Menu className="w-6 h-6" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Illustrated 7-Family Mega-Menu (Pattern moo.com) */}
        {megaOpen && (
          <div
            onMouseEnter={openMega}
            onMouseLeave={scheduleCloseMega}
            className="hidden md:block absolute left-0 right-0 top-full bg-white border-b border-black/10 shadow-xl z-50"
          >
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-black/8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B01E23]">
                    Catalogue complet — 7 familles · 68 solutions
                  </p>
                  <p className="text-sm text-[#1A1A1A]/75 mt-0.5">
                    Explorez nos pôles Création & Design et Marquage & Impression.
                  </p>
                </div>
                <Link
                  to="/services"
                  onClick={() => setMegaState(false)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B01E23] hover:text-[#7A1A1E] whitespace-nowrap"
                >
                  <span>Voir toutes les familles</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                {families.map((fam) => (
                  <div
                    key={fam.id}
                    className="group flex flex-col rounded-lg border border-black/8 bg-[#F4F3F3]/60 hover:bg-white hover:border-[#B01E23]/40 transition-colors p-2.5"
                  >
                    <Link
                      to={`/services/${fam.slug}`}
                      onClick={() => setMegaState(false)}
                      className="block"
                    >
                      <div className="aspect-[4/3] rounded overflow-hidden bg-white mb-2.5">
                        <ResilientImage
                          src={fam.media_couverture?.url}
                          alt={fam.media_couverture?.texte_alternatif || fam.nom}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <h3 className="font-display text-xs font-bold text-[#1A1A1A] group-hover:text-[#B01E23] leading-snug">
                        {fam.nom}
                      </h3>
                    </Link>
                    <ul className="mt-2 space-y-1">
                      {(fam.exemples ?? []).slice(0, 3).map((ex) => (
                        <li key={ex.id}>
                          <Link
                            to={`/services/${fam.slug}/${ex.slug}`}
                            onClick={() => setMegaState(false)}
                            className="block text-[11px] text-[#1A1A1A]/75 hover:text-[#B01E23] truncate"
                          >
                            {ex.nom}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Full-Screen Mobile Menu Panel (Pattern tesla.com) */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu mobile"
          className="fixed inset-0 z-50 bg-white flex flex-col overflow-y-auto md:hidden"
        >
          <div className="h-16 px-4 flex items-center justify-between border-b border-black/10 shrink-0">
            <Link to="/" onClick={() => setMobileOpen(false)}>
              <ConcamLogo />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Fermer le menu"
              className="w-11 h-11 inline-flex items-center justify-center rounded-md text-[#1A1A1A] hover:bg-[#F4F3F3] cursor-pointer"
            >
              <X className="w-6 h-6" strokeWidth={1.5} />
            </button>
          </div>

          <div className="flex-1 px-6 py-8 flex flex-col justify-between gap-8">
            <nav className="flex flex-col gap-5" aria-label="Menu mobile principal">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
              >
                Accueil
              </Link>
              <Link
                to="/a-propos"
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
              >
                À propos
              </Link>
              <div>
                <Link
                  to="/services"
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
                >
                  Services
                </Link>
                <div className="mt-3 pl-3 border-l border-black/15 grid grid-cols-1 gap-2">
                  {families.map((fam) => (
                    <Link
                      key={fam.id}
                      to={`/services/${fam.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="text-sm text-[#1A1A1A]/80 hover:text-[#B01E23] py-1"
                    >
                      {fam.nom}
                    </Link>
                  ))}
                </div>
              </div>
              <Link
                to="/galerie"
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
              >
                Galerie
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
              >
                Contact
              </Link>
            </nav>

            <div className="pt-4 border-t border-black/10 space-y-3">
              <Link
                to="/contact?intent=devis"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center px-6 py-3.5 text-base font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md"
              >
                Demander un devis
              </Link>
              <Link
                to="/mentions-legales"
                onClick={() => setMobileOpen(false)}
                className="block text-center text-xs text-[#1A1A1A]/70 py-2"
              >
                Mentions légales et confidentialité
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
