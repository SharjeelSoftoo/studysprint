import { BOX_LABELS, getBoxDistribution, type Card, type LeitnerBox } from '@studysprint/core';

interface LeitnerProgressProps {
  cards: Card[];
}

const BOX_COLORS: Record<LeitnerBox, string> = {
  1: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  2: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  3: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  4: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  5: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
};

export function LeitnerProgress({ cards }: LeitnerProgressProps) {
  const distribution = getBoxDistribution(cards);
  const boxes: LeitnerBox[] = [1, 2, 3, 4, 5];

  return (
    <div className="grid grid-cols-5 gap-2" aria-label="Leitner box progress">
      {boxes.map((box) => (
        <div
          key={box}
          className={`rounded-xl border px-3 py-2.5 text-center transition ${BOX_COLORS[box]}`}
          title={BOX_LABELS[box]}
        >
          <div className="text-xs font-medium opacity-80">Box {box}</div>
          <div className="mt-0.5 text-lg font-bold" data-testid={`box-${box}-count`}>
            {distribution[box]}
          </div>
        </div>
      ))}
    </div>
  );
}
