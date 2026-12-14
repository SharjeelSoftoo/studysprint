export type LeitnerBox = 1 | 2 | 3 | 4 | 5;

export interface Deck {
  id: string;
  title: string;
  description: string;
  createdAt: string;
}

export interface Card {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  box: LeitnerBox;
  lastReviewedAt: string | null;
  createdAt: string;
}

export interface DeckWithStats extends Deck {
  cardCount: number;
  masteredCount: number;
}

export interface BoxDistribution {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
}
