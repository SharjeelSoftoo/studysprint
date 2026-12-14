import { describe, expect, it } from 'vitest';
import { getBoxDistribution, sortCardsForStudy, updateCardBox } from './leitner.js';
import type { Card } from './types.js';

describe('Leitner System Core Logic', () => {
  it('advances card box by 1 on correct answer and caps at Box 5', () => {
    expect(updateCardBox(1, true)).toBe(2);
    expect(updateCardBox(2, true)).toBe(3);
    expect(updateCardBox(3, true)).toBe(4);
    expect(updateCardBox(4, true)).toBe(5);
    expect(updateCardBox(5, true)).toBe(5);
  });

  it('resets card to Box 1 on incorrect answer regardless of current box', () => {
    expect(updateCardBox(1, false)).toBe(1);
    expect(updateCardBox(2, false)).toBe(1);
    expect(updateCardBox(3, false)).toBe(1);
    expect(updateCardBox(4, false)).toBe(1);
    expect(updateCardBox(5, false)).toBe(1);
  });

  it('computes box distribution and sorts cards by lowest box first', () => {
    const cards: Card[] = [
      { id: 'a', deckId: 'd1', question: 'Q1', answer: 'A1', box: 4, lastReviewedAt: null, createdAt: '' },
      { id: 'b', deckId: 'd1', question: 'Q2', answer: 'A2', box: 1, lastReviewedAt: null, createdAt: '' },
      { id: 'c', deckId: 'd1', question: 'Q3', answer: 'A3', box: 5, lastReviewedAt: null, createdAt: '' },
      { id: 'd', deckId: 'd1', question: 'Q4', answer: 'A4', box: 1, lastReviewedAt: null, createdAt: '' },
    ];

    expect(getBoxDistribution(cards)).toEqual({ 1: 2, 2: 0, 3: 0, 4: 1, 5: 1 });
    expect(sortCardsForStudy(cards).map((c) => c.box)).toEqual([1, 1, 4, 5]);
  });
});
