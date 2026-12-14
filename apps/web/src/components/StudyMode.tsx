import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, RotateCcw, XCircle } from 'lucide-react';
import { sortCardsForStudy, type Card, type Deck, type LeitnerBox } from '@studysprint/core';

interface StudyModeProps {
  deck: Deck;
  cards: Card[];
  onGradeCard: (cardId: string, currentBox: LeitnerBox, isCorrect: boolean) => Promise<Card>;
  onExit: () => void;
}

export function StudyMode({ deck, cards, onGradeCard, onExit }: StudyModeProps) {
  const [sessionCards] = useState<Card[]>(() => sortCardsForStudy(cards));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isComplete = currentIndex >= sessionCards.length;
  const currentCard = sessionCards[currentIndex];
  const totalCards = sessionCards.length;

  const accuracy = useMemo(() => {
    const answered = correctCount + incorrectCount;
    if (answered === 0) return 0;
    return Math.round((correctCount / answered) * 100);
  }, [correctCount, incorrectCount]);

  async function handleGrade(isCorrect: boolean) {
    if (!currentCard || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onGradeCard(currentCard.id, currentCard.box, isCorrect);
      if (isCorrect) {
        setCorrectCount((c) => c + 1);
      } else {
        setIncorrectCount((c) => c + 1);
      }
      setIsRevealed(false);
      setCurrentIndex((i) => i + 1);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleRestart() {
    setCurrentIndex(0);
    setIsRevealed(false);
    setCorrectCount(0);
    setIncorrectCount(0);
  }

  if (totalCards === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center">
        <p className="text-slate-300">No cards in this deck to study.</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Deck
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Exit Study
        </button>

        <div className="text-sm font-medium text-slate-400">
          {deck.title} ·{' '}
          <span className="text-white">
            {Math.min(currentIndex + 1, totalCards)} / {totalCards}
          </span>
        </div>
      </div>

      {isComplete ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-8 text-center shadow-xl">
          <h2 className="text-2xl font-bold text-white">Session Complete!</h2>
          <p className="mt-2 text-sm text-slate-400">
            You reviewed {totalCards} {totalCards === 1 ? 'card' : 'cards'} in {deck.title}.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs text-slate-400">Correct</div>
              <div className="mt-1 text-2xl font-bold text-emerald-400">{correctCount}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs text-slate-400">Incorrect</div>
              <div className="mt-1 text-2xl font-bold text-rose-400">{incorrectCount}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs text-slate-400">Accuracy</div>
              <div className="mt-1 text-2xl font-bold text-indigo-400">{accuracy}%</div>
            </div>
          </div>

          <div className="mt-8 flex justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              Study Again
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Back to Deck
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300">
              Current: Box {currentCard.box}
            </span>
            <span className="text-xs text-slate-500">Leitner Spaced Repetition</span>
          </div>

          <div className="mt-8 min-h-[120px]">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Question
            </div>
            <p className="mt-2 text-xl font-semibold text-white">{currentCard.question}</p>
          </div>

          {isRevealed ? (
            <div className="mt-6 space-y-6 border-t border-slate-800 pt-6">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Answer
                </div>
                <p className="mt-2 text-lg text-slate-200">{currentCard.answer}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleGrade(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                >
                  <XCircle className="h-5 w-5" />
                  Incorrect (Box 1)
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleGrade(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  Correct (Box {Math.min(currentCard.box + 1, 5)})
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-8 border-t border-slate-800 pt-6">
              <button
                type="button"
                onClick={() => setIsRevealed(true)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                <Eye className="h-4 w-4" />
                Reveal Answer
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
