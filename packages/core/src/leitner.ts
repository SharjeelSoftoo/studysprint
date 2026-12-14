import type { BoxDistribution, Card, LeitnerBox } from './types.js';

export const MIN_BOX: LeitnerBox = 1;
export const MAX_BOX: LeitnerBox = 5;

export const BOX_LABELS: Record<LeitnerBox, string> = {
  1: 'New / Review Daily',
  2: 'Every 2 Days',
  3: 'Every 4 Days',
  4: 'Weekly',
  5: 'Mastered',
};

/**
 * Core Leitner System transition rule:
 * - Wrong answer: reset card to Box 1.
 * - Correct answer: advance card by 1 box, capped at Box 5.
 */
export function updateCardBox(currentBox: number, isCorrect: boolean): LeitnerBox {
  const normalizedBox = Math.min(Math.max(Math.round(currentBox), MIN_BOX), MAX_BOX);
  if (!isCorrect) {
    return MIN_BOX;
  }
  return Math.min(normalizedBox + 1, MAX_BOX) as LeitnerBox;
}

/**
 * Counts how many cards currently sit in each Leitner box (1-5).
 */
export function getBoxDistribution(cards: Pick<Card, 'box'>[]): BoxDistribution {
  const distribution: BoxDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const card of cards) {
    const box = Math.min(Math.max(card.box, MIN_BOX), MAX_BOX) as LeitnerBox;
    distribution[box] += 1;
  }
  return distribution;
}

/**
 * Orders cards for study so lower-box (less mastered) cards appear first.
 */
export function sortCardsForStudy(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => a.box - b.box);
}
