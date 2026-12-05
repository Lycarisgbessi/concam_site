import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import type { ContactParameters, PageRecord } from '../types';

export function LegalPage({ contact }: { contact: ContactParameters | null }) {
  const [page, setPage] = useState<PageRecord | null>(null);

  useEffect(() => {
    document.title = 'Mentions légales et confidentialité — Agence CONCAM';
    apiFetch<{ page: PageRecord }>('/api/pages/mentions-legales')
      .then((res) => setPage(res.page))
      .catch(() => {});
  }, []);

  const contenu = (page?.contenu ?? {}) as Record<string, string>;

  return (
    <div className="bg-white py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
          Informations réglementaires
        </span>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]">
          {page?.hero_titre ?? 'Mentions légales et protection des données'}
        </h1>
        <p className="mt-3 text-base text-[#1A1A1A]/75">
          {page?.hero_sous_titre ??
            'Informations juridiques de CONCAM SARL et engagements relatifs à vos données personnelles.'}
        </p>

        <div className="mt-10 space-y-8 border-t border-black/10 pt-8 text-sm sm:text-base text-[#1A1A1A]/85 leading-relaxed">
          <section>
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] mb-2">
              1. Éditeur du site
            </h2>
            <p>
              {contenu.editeur ??
                'CONCAM SARL — Communication et Press, dirigée par Mme Camara Kadiatou Conté.'}
            </p>
            <p className="mt-2">
              <strong>Siège social :</strong>{' '}
              {contact?.adresse ??
                contenu.siege ??
                'Manquepas, à environ 50 mètres de la Pharmacie Manquepas, Commune de Kaloum, Conakry, République de Guinée.'}
            </p>
            <p className="mt-2">
              <strong>Courriels :</strong> {(contact?.courriels ?? ['agenceconcam@gmail.com', 'agenceconcam2@gmail.com']).join(', ')}
            </p>
            <p className="mt-1">
              <strong>Téléphones :</strong> {(contact?.telephones ?? ['+224 622 85 70 35', '+224 620 42 87 29', '+224 628 20 98 66']).join(' · ')}
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] mb-2">
              2. Protection des données personnelles
            </h2>
            <p>
              {contenu.donnees_personnelles ??
                'Les informations recueillies via le formulaire de contact sont exclusivement destinées au traitement de votre demande de devis par l’équipe CONCAM. Aucune donnée personnelle n’est transmise à des tiers sans votre consentement.'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] mb-2">
              3. Droit d’accès et de suppression
            </h2>
            <p>
              {contenu.droits ??
                'Conformément aux bonnes pratiques de protection des données, vous disposez d’un droit d’accès, de rectification et de suppression de vos messages en écrivant à agenceconcam@gmail.com.'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] mb-2">
              4. Propriété intellectuelle
            </h2>
            <p>
              L’ensemble des éléments graphiques, logotypes (ampoule géométrique), visuels de réalisations, textes officiels et publications du magazine « Réussite » figurant sur ce site sont la propriété exclusive de CONCAM SARL. Toute reproduction sans autorisation écrite préalable est interdite.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-black/10">
          <Link to="/" className="text-sm font-semibold text-[#B01E23] hover:underline">
            ← Retour à l’accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
