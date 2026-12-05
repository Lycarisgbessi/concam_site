import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { TriangleSwarm } from '../components/ConcamMotifs';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page introuvable (404) — Agence CONCAM';
  }, []);

  return (
    <div className="relative min-h-[70vh] flex items-center justify-center bg-white overflow-hidden py-20 px-4">
      <TriangleSwarm className="absolute left-6 top-10 w-56 h-44 opacity-80" />
      <TriangleSwarm className="absolute right-6 bottom-10 w-56 h-44 rotate-180 opacity-80" />

      <div className="relative z-10 max-w-xl text-center">
        <span className="font-display text-7xl sm:text-8xl font-extrabold text-[#B01E23] tabular-nums">
          404
        </span>
        <h1 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold text-[#1A1A1A]">
          Cette page est introuvable
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#1A1A1A]/75 leading-relaxed">
          La page demandée a peut-être été déplacée ou l’adresse saisie est incomplète. Retrouvez l’ensemble de nos 7 familles de services ou revenez à l’accueil.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors"
          >
            <span>Retour à l’accueil</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
          <Link
            to="/services"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md transition-colors"
          >
            Explorer nos services
          </Link>
        </div>
      </div>
    </div>
  );
}
