import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const CONSENT_KEY = 'concam_privacy_consent_v1';

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        const timer = window.setTimeout(() => setVisible(true), 800);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage access issues
    }
  }, []);

  const handleChoice = (choice: 'accepted' | 'refused') => {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice, date: new Date().toISOString() }));
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Gestion du consentement des cookies"
      className="fixed bottom-20 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-auto sm:max-w-md z-40 bg-white border border-black/15 rounded-xl shadow-2xl p-5"
    >
      <h2 className="font-display text-sm font-bold text-[#1A1A1A]">
        Respect de votre confidentialité
      </h2>
      <p className="mt-1.5 text-xs text-[#1A1A1A]/75 leading-relaxed">
        L’Agence CONCAM utilise des cookies techniques essentiels au fonctionnement du site. Aucune donnée personnelle n’est transmise à des tiers sans votre accord.{' '}
        <Link to="/mentions-legales" className="underline text-[#B01E23] font-medium">
          En savoir plus
        </Link>
        .
      </p>
      <div className="mt-4 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => handleChoice('refused')}
          className="px-3.5 py-2 text-xs font-semibold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md transition-colors cursor-pointer"
        >
          Refuser les traceurs
        </button>
        <button
          type="button"
          onClick={() => handleChoice('accepted')}
          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors cursor-pointer"
        >
          Accepter
        </button>
      </div>
    </aside>
  );
}
