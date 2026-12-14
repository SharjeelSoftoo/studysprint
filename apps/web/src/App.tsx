import { useCallback, useEffect, useMemo, useState } from 'react';
import { Sparkles, Database } from 'lucide-react';
import type { Card, DeckWithStats, LeitnerBox } from '@studysprint/core';
import { createRepository, type StudyRepository } from './lib/storage';
import { isSupabaseConfigured } from './lib/supabase';
import { DeckList } from './components/DeckList';
import { DeckDetail } from './components/DeckDetail';
import { StudyMode } from './components/StudyMode';

type ViewMode = 'decks' | 'detail' | 'study';

interface AppProps {
  repository?: StudyRepository;
}

export function App({ repository }: AppProps) {
  const repo = useMemo(() => repository ?? createRepository(), [repository]);
  const [decks, setDecks] = useState<DeckWithStats[]>([]);
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [view, setView] = useState<ViewMode>('decks');
  const [error, setError] = useState<string | null>(null);

  const loadDecks = useCallback(async () => {
    try {
      const list = await repo.listDecks();
      setDecks(list);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load decks');
    }
  }, [repo]);

  const loadCards = useCallback(
    async (deckId: string) => {
      try {
        const list = await repo.listCards(deckId);
        setCards(list);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load cards');
      }
    },
    [repo]
  );

  useEffect(() => {
    void loadDecks();
  }, [loadDecks]);

  const selectedDeck = useMemo(
    () => decks.find((d) => d.id === selectedDeckId) ?? null,
    [decks, selectedDeckId]
  );

  async function handleCreateDeck(title: string, description: string) {
    await repo.createDeck({ title, description });
    await loadDecks();
  }

  async function handleDeleteDeck(deckId: string) {
    await repo.deleteDeck(deckId);
    if (selectedDeckId === deckId) {
      setSelectedDeckId(null);
      setView('decks');
    }
    await loadDecks();
  }

  async function handleSelectDeck(deckId: string) {
    setSelectedDeckId(deckId);
    await loadCards(deckId);
    setView('detail');
  }

  async function handleAddCard(question: string, answer: string) {
    if (!selectedDeckId) return;
    await repo.createCard({ deckId: selectedDeckId, question, answer });
    await Promise.all([loadCards(selectedDeckId), loadDecks()]);
  }

  async function handleEditCard(cardId: string, question: string, answer: string) {
    if (!selectedDeckId) return;
    await repo.updateCard({ id: cardId, question, answer });
    await loadCards(selectedDeckId);
  }

  async function handleDeleteCard(cardId: string) {
    if (!selectedDeckId) return;
    await repo.deleteCard(cardId);
    await Promise.all([loadCards(selectedDeckId), loadDecks()]);
  }

  async function handleGradeCard(
    cardId: string,
    currentBox: LeitnerBox,
    isCorrect: boolean
  ): Promise<Card> {
    const updated = await repo.recordReview(cardId, currentBox, isCorrect);
    setCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    await loadDecks();
    return updated;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setView('decks');
              setSelectedDeckId(null);
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">StudySprint</h1>
              <p className="text-xs text-slate-400">Leitner Flashcard Trainer</p>
            </div>
          </button>

          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-slate-400"
            title={
              isSupabaseConfigured
                ? 'Connected to Supabase PostgreSQL'
                : 'Using local browser storage (set VITE_SUPABASE_URL to connect Supabase)'
            }
          >
            <Database className="h-3.5 w-3.5 text-indigo-400" />
            <span>{isSupabaseConfigured ? 'Supabase Connected' : 'Local Mode'}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          >
            {error}
          </div>
        )}

        {view === 'decks' && (
          <DeckList
            decks={decks}
            onCreateDeck={handleCreateDeck}
            onSelectDeck={handleSelectDeck}
            onDeleteDeck={handleDeleteDeck}
          />
        )}

        {view === 'detail' && selectedDeck && (
          <DeckDetail
            deck={selectedDeck}
            cards={cards}
            onBack={() => setView('decks')}
            onStartStudy={() => setView('study')}
            onAddCard={handleAddCard}
            onEditCard={handleEditCard}
            onDeleteCard={handleDeleteCard}
          />
        )}

        {view === 'study' && selectedDeck && (
          <StudyMode
            deck={selectedDeck}
            cards={cards}
            onGradeCard={handleGradeCard}
            onExit={() => setView('detail')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
