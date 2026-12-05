import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronRight,
  MessageSquareText,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { matchChatbotReply } from '../shared/utils';
import type { ChatbotConfig, ChatbotQaItem } from '../types';

interface ChatTurn {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  ctaLabel?: string;
  ctaHref?: string;
  suggestions?: ChatbotQaItem[];
}

export function ConcamChatbot({ config }: { config: ChatbotConfig | null }) {
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Toutes');
  const [queryInput, setQueryInput] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const logEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const activeQas = useMemo(
    () =>
      (config?.qas ?? [])
        .filter((qa) => qa.actif)
        .sort((a, b) => a.ordre - b.ordre),
    [config],
  );

  const categories = useMemo(() => {
    const cats: string[] = [];
    for (const qa of activeQas) {
      if (qa.categorie && !cats.includes(qa.categorie)) {
        cats.push(qa.categorie);
      }
    }
    return ['Toutes', ...cats];
  }, [activeQas]);

  const filteredQas = useMemo(() => {
    if (selectedCategory === 'Toutes') return activeQas;
    return activeQas.filter((qa) => qa.categorie === selectedCategory);
  }, [activeQas, selectedCategory]);

  // Initialize welcome turn once config arrives
  useEffect(() => {
    if (!config) return;
    setTurns((prev) => {
      if (prev.length > 0) return prev;
      return [
        {
          id: 'welcome',
          sender: 'bot',
          text: config.message_accueil,
        },
      ];
    });
  }, [config]);

  useEffect(() => {
    if (open) {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [turns, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!config || !config.actif || activeQas.length === 0) {
    return null;
  }

  const pushQaAnswer = (qa: ChatbotQaItem) => {
    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const related = activeQas
      .filter((item) => item.id !== qa.id && item.categorie === qa.categorie)
      .slice(0, 2);

    setTurns((prev) => [
      ...prev,
      {
        id: `u-${uid}`,
        sender: 'user',
        text: qa.question,
      },
      {
        id: `b-${uid}`,
        sender: 'bot',
        text: qa.reponse,
        ctaLabel: qa.cta_label || undefined,
        ctaHref: qa.cta_href || undefined,
        suggestions: related,
      },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (!trimmed) return;

    const result = matchChatbotReply(trimmed, config);
    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setTurns((prev) => [
      ...prev,
      {
        id: `u-${uid}`,
        sender: 'user',
        text: trimmed,
      },
      {
        id: `b-${uid}`,
        sender: 'bot',
        text: result.reply,
        ctaLabel: result.ctaLabel,
        ctaHref: result.ctaHref,
        suggestions: result.suggestions as ChatbotQaItem[],
      },
    ]);
    setQueryInput('');
  };

  const resetConversation = () => {
    setSelectedCategory('Toutes');
    setTurns([
      {
        id: `welcome-${Date.now()}`,
        sender: 'bot',
        text: config.message_accueil,
      },
    ]);
    inputRef.current?.focus();
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="concam-chatbot-panel"
          aria-label="Ouvrir l'assistant questions fréquentes CONCAM"
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex items-center gap-2.5 bg-[#1A1A1A] hover:bg-[#B01E23] text-white px-4 py-3 rounded-xl shadow-2xl border border-white/15 transition-colors cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-[#B01E23] flex items-center justify-center shrink-0">
            <MessageSquareText className="w-4 h-4 text-white" strokeWidth={1.8} />
          </span>
          <span className="text-xs font-bold tracking-wide whitespace-nowrap">
            Questions fréquentes
          </span>
        </button>
      )}

      {open && (
        <section
          id="concam-chatbot-panel"
          role="dialog"
          aria-label={config.titre}
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 w-[min(420px,calc(100vw-2rem))] h-[min(620px,calc(100vh-2rem))] flex flex-col bg-white rounded-2xl border border-black/15 shadow-2xl overflow-hidden"
        >
          {/* En-tête CONCAM */}
          <header className="bg-[#1A1A1A] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0 border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-[#B01E23] flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <polygon points="32,6 16,30 32,24" fill="#FFFFFF" />
                  <polygon points="32,6 48,30 32,24" fill="rgba(255,255,255,0.8)" />
                  <polygon points="16,30 24,46 32,24" fill="#FFFFFF" opacity="0.92" />
                  <polygon points="48,30 40,46 32,24" fill="#FFFFFF" opacity="0.78" />
                  <polygon points="24,46 40,46 32,33" fill="rgba(255,255,255,0.85)" />
                  <rect x="25" y="50" width="14" height="4" rx="2" fill="#FFFFFF" />
                </svg>
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-sm font-extrabold truncate">{config.titre}</h2>
                <p className="text-[11px] text-white/70 truncate">{config.sous_titre}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={resetConversation}
                title="Réinitialiser la conversation"
                aria-label="Réinitialiser la conversation"
                className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Fermer l'assistant"
                aria-label="Fermer l'assistant"
                className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-[#B01E23] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Fil de conversation */}
          <div
            role="log"
            aria-live="polite"
            className="flex-1 overflow-y-auto bg-[#F4F3F3] px-4 py-4 space-y-3"
          >
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={`flex flex-col ${turn.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    turn.sender === 'user'
                      ? 'bg-[#B01E23] text-white font-medium'
                      : 'bg-white text-[#1A1A1A] border border-black/10 shadow-xs'
                  }`}
                >
                  <p className="whitespace-pre-line">{turn.text}</p>

                  {turn.sender === 'bot' && turn.ctaLabel && turn.ctaHref && (
                    <div className="mt-2.5 pt-2.5 border-t border-black/8">
                      {turn.ctaHref.startsWith('/') ? (
                        <Link
                          to={turn.ctaHref}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B01E23] hover:text-[#7A1A1E] transition-colors"
                        >
                          <span>{turn.ctaLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </Link>
                      ) : (
                        <a
                          href={turn.ctaHref}
                          target={turn.ctaHref.startsWith('http') ? '_blank' : undefined}
                          rel={turn.ctaHref.startsWith('http') ? 'noreferrer' : undefined}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B01E23] hover:text-[#7A1A1E] transition-colors"
                        >
                          <span>{turn.ctaLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      )}
                    </div>
                  )}

                  {turn.sender === 'bot' && turn.suggestions && turn.suggestions.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-black/8 space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#1A1A1A]/55">
                        Questions associées
                      </p>
                      <div className="space-y-1">
                        {turn.suggestions.map((sug) => (
                          <button
                            key={sug.id}
                            type="button"
                            onClick={() => pushQaAnswer(sug)}
                            className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-[#F4F3F3] hover:bg-[#B01E23]/10 text-[11px] font-semibold text-[#1A1A1A] hover:text-[#B01E23] transition-colors cursor-pointer"
                          >
                            <span className="line-clamp-2">{sug.question}</span>
                            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

          {/* Sélecteur de questions pré-faites par thème */}
          <div className="bg-white border-t border-black/10 px-3 pt-2.5 pb-2 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                      : 'bg-[#F4F3F3] text-[#1A1A1A]/80 border-black/8 hover:border-[#B01E23]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="max-h-32 overflow-y-auto space-y-1.5 pr-0.5">
              {filteredQas.map((qa) => (
                <button
                  key={qa.id}
                  type="button"
                  onClick={() => pushQaAnswer(qa)}
                  className="w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F4F3F3]/80 hover:bg-[#B01E23]/10 border border-black/8 hover:border-[#B01E23]/40 text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer"
                >
                  <span className="line-clamp-2">{qa.question}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#B01E23]" />
                </button>
              ))}
            </div>
          </div>

          {/* Recherche par mot-clé */}
          <form
            onSubmit={handleSubmit}
            className="bg-white border-t border-black/10 p-3 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Posez une question ou tapez un mot-clé..."
              aria-label="Saisir un mot-clé ou une question"
              className="flex-1 min-w-0 px-3 py-2 text-xs rounded-lg border border-black/15 bg-[#F4F3F3]/60 focus:bg-white focus:outline-none focus:border-[#B01E23]"
            />
            <button
              type="submit"
              aria-label="Envoyer la question"
              className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-[#B01E23] hover:bg-[#7A1A1E] text-white transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
