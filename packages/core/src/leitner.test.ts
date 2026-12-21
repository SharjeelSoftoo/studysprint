import { describe, expect, it } from 'vitest';
import { getBoxDistribution, sortCardsForStudy, updateCardBox } from './leitner.js';
import type { Card, LeitnerBox } from './types.js';

const card = (id: string, box: LeitnerBox, createdAt = '2026-01-01T00:00:00Z'): Card => ({
  id,
  deckId: 'd1',
  question: `Q${id}`,
  answer: `A${id}`,
  box,
  lastReviewedAt: null,
  createdAt,
});

describe('Leitner moves', () => {
  it('moves a card up one box on a correct answer', () => {
    expect(updateCardBox(1, true)).toBe(2);
    expect(updateCardBox(2, true)).toBe(3);
    expect(updateCardBox(3, true)).toBe(4);
    expect(updateCardBox(4, true)).toBe(5);
  });

  it('keeps a card in box 5 when answered correctly at the top box', () => {
    expect(updateCardBox(5, true)).toBe(5);
  });

  it('sends a card back to box 1 on a wrong answer from any box', () => {
    for (const box of [1, 2, 3, 4, 5]) {
      expect(updateCardBox(box, false)).toBe(1);
    }
  });

  it('clamps out-of-range input before applying the rule', () => {
    expect(updateCardBox(0, true)).toBe(2);
    expect(updateCardBox(9, true)).toBe(5);
  });
});

describe('Study order', () => {
  it('shows lower boxes first', () => {
    const cards = [card('a', 4), card('b', 1), card('c', 5), card('d', 2)];
    expect(sortCardsForStudy(cards).map((c) => c.id)).toEqual(['b', 'd', 'a', 'c']);
  });

  it('keeps creation order for cards in the same box and does not mutate the input', () => {
    const cards = [card('x', 3), card('y', 1), card('z', 3)];
    const snapshot = cards.map((c) => c.id);
    expect(sortCardsForStudy(cards).map((c) => c.id)).toEqual(['y', 'x', 'z']);
    expect(cards.map((c) => c.id)).toEqual(snapshot);
  });

  it('counts cards per box', () => {
    const cards = [card('a', 4), card('b', 1), card('c', 5), card('d', 1)];
    expect(getBoxDistribution(cards)).toEqual({ 1: 2, 2: 0, 3: 0, 4: 1, 5: 1 });
  });
});
