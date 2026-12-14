import { useState } from 'react';
import { ArrowLeft, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import type { Card, Deck } from '@studysprint/core';
import { CardFormModal } from './CardFormModal';
import { LeitnerProgress } from './LeitnerProgress';

interface DeckDetailProps {
  deck: Deck;
  cards: Card[];
  onBack: () => void;
  onStartStudy: () => void;
  onAddCard: (question: string, answer: string) => Promise<void>;
  onEditCard: (cardId: string, question: string, answer: string) => Promise<void>;
  onDeleteCard: (cardId: string) => Promise<void>;
}

export function DeckDetail({
  deck,
  cards,
  onBack,
  onStartStudy,
  onAddCard,
  onEditCard,
  onDeleteCard,
}: DeckDetailProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Decks
          </button>
          <div>
            <h2 className="text-xl font-bold text-white">{deck.title}</h2>
            {deck.description && <p className="text-sm text-slate-400">{deck.description}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Add Card
          </button>
          <button
            type="button"
            onClick={onStartStudy}
            disabled={cards.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-4 w-4" />
            Study Deck ({cards.length})
          </button>
        </div>
      </div>

      <LeitnerProgress cards={cards} />

      {cards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center">
          <p className="text-sm font-medium text-slate-300">This deck has no flashcards yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            Click &ldquo;Add Card&rdquo; to create your first question and answer.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
                    Box {card.box}
                  </span>
                  <p className="text-sm font-semibold text-white">{card.question}</p>
                </div>
                <p className="text-sm text-slate-400">{card.answer}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCard(card)}
                  aria-label={`Edit card ${card.question}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCard(card.id)}
                  aria-label={`Delete card ${card.question}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isAddOpen && (
        <CardFormModal
          title="Add Flashcard"
          submitLabel="Add Card"
          onSubmit={onAddCard}
          onClose={() => setIsAddOpen(false)}
        />
      )}

      {editingCard && (
        <CardFormModal
          title="Edit Flashcard"
          submitLabel="Save Changes"
          initialQuestion={editingCard.question}
          initialAnswer={editingCard.answer}
          onSubmit={(q, a) => onEditCard(editingCard.id, q, a)}
          onClose={() => setEditingCard(null)}
        />
      )}
    </div>
  );
}
