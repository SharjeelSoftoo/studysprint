import { useState, type FormEvent } from 'react';
import { BookOpen, Plus, Trash2, Layers } from 'lucide-react';
import type { DeckWithStats } from '@studysprint/core';

interface DeckListProps {
  decks: DeckWithStats[];
  onCreateDeck: (title: string, description: string) => Promise<void>;
  onSelectDeck: (deckId: string) => void;
  onDeleteDeck: (deckId: string) => Promise<void>;
}

export function DeckList({ decks, onCreateDeck, onSelectDeck, onDeleteDeck }: DeckListProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a deck title.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      await onCreateDeck(title.trim(), description.trim());
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create deck');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-white">Create a New Deck</h2>
        <p className="mt-1 text-sm text-slate-400">
          Organize your flashcards by topic, course, or interview area.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="deck-title" className="block text-sm font-medium text-slate-300">
                Deck Title
              </label>
              <input
                id="deck-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., System Design Basics"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="deck-description" className="block text-sm font-medium text-slate-300">
                Description (optional)
              </label>
              <input
                id="deck-description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Caching, sharding, load balancers"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-rose-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Create Deck
          </button>
        </form>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Your Decks ({decks.length})</h2>
        </div>

        {decks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center">
            <Layers className="mx-auto h-10 w-10 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">No decks yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Create your first flashcard deck above to start studying.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {decks.map((deck) => (
              <div
                key={deck.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-indigo-500/60"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectDeck(deck.id)}
                      className="text-left text-base font-semibold text-white hover:text-indigo-400"
                    >
                      {deck.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDeck(deck.id)}
                      aria-label={`Delete deck ${deck.title}`}
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {deck.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-400">{deck.description}</p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-3.5 text-xs text-slate-400">
                  <span>
                    {deck.cardCount} {deck.cardCount === 1 ? 'card' : 'cards'} ·{' '}
                    <span className="text-emerald-400">{deck.masteredCount} mastered</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectDeck(deck.id)}
                    className="inline-flex items-center gap-1.5 font-medium text-indigo-400 hover:text-indigo-300"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
