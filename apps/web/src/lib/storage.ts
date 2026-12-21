import {
  updateCardBox,
  validateCardInput,
  validateDeckInput,
  type Card,
  type Deck,
  type DeckWithStats,
  type LeitnerBox,
} from '@studysprint/core';
import { supabase } from './supabase';

export interface CreateDeckInput {
  title: string;
  description?: string;
}

export interface CreateCardInput {
  deckId: string;
  question: string;
  answer: string;
}

export interface UpdateCardInput {
  id: string;
  question: string;
  answer: string;
}

export interface StudyRepository {
  listDecks(): Promise<DeckWithStats[]>;
  createDeck(input: CreateDeckInput): Promise<Deck>;
  deleteDeck(deckId: string): Promise<void>;
  listCards(deckId: string): Promise<Card[]>;
  createCard(input: CreateCardInput): Promise<Card>;
  updateCard(input: UpdateCardInput): Promise<Card>;
  deleteCard(cardId: string): Promise<void>;
  recordReview(cardId: string, currentBox: LeitnerBox, isCorrect: boolean): Promise<Card>;
}

const DECKS_KEY = 'studysprint_decks';
const CARDS_KEY = 'studysprint_cards';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export class LocalStorageRepository implements StudyRepository {
  private readDecks(): Deck[] {
    const raw = localStorage.getItem(DECKS_KEY);
    return raw ? (JSON.parse(raw) as Deck[]) : [];
  }

  private writeDecks(decks: Deck[]): void {
    localStorage.setItem(DECKS_KEY, JSON.stringify(decks));
  }

  private readCards(): Card[] {
    const raw = localStorage.getItem(CARDS_KEY);
    return raw ? (JSON.parse(raw) as Card[]) : [];
  }

  private writeCards(cards: Card[]): void {
    localStorage.setItem(CARDS_KEY, JSON.stringify(cards));
  }

  async listDecks(): Promise<DeckWithStats[]> {
    const decks = this.readDecks();
    const cards = this.readCards();
    return decks.map((deck) => {
      const deckCards = cards.filter((c) => c.deckId === deck.id);
      return {
        ...deck,
        cardCount: deckCards.length,
        masteredCount: deckCards.filter((c) => c.box === 5).length,
      };
    });
  }

  async createDeck(input: CreateDeckInput): Promise<Deck> {
    const check = validateDeckInput(input.title, input.description);
    if (!check.ok) throw new Error(check.error);
    const title = input.title.trim();
    const deck: Deck = {
      id: generateId(),
      title,
      description: (input.description ?? '').trim(),
      createdAt: new Date().toISOString(),
    };
    const decks = this.readDecks();
    this.writeDecks([deck, ...decks]);
    return deck;
  }

  async deleteDeck(deckId: string): Promise<void> {
    this.writeDecks(this.readDecks().filter((d) => d.id !== deckId));
    this.writeCards(this.readCards().filter((c) => c.deckId !== deckId));
  }

  async listCards(deckId: string): Promise<Card[]> {
    return this.readCards().filter((c) => c.deckId === deckId);
  }

  async createCard(input: CreateCardInput): Promise<Card> {
    const check = validateCardInput(input.question, input.answer);
    if (!check.ok) throw new Error(check.error);
    const question = input.question.trim();
    const answer = input.answer.trim();
    const card: Card = {
      id: generateId(),
      deckId: input.deckId,
      question,
      answer,
      box: 1,
      lastReviewedAt: null,
      createdAt: new Date().toISOString(),
    };
    this.writeCards([...this.readCards(), card]);
    return card;
  }

  async updateCard(input: UpdateCardInput): Promise<Card> {
    const check = validateCardInput(input.question, input.answer);
    if (!check.ok) throw new Error(check.error);
    const question = input.question.trim();
    const answer = input.answer.trim();
    const cards = this.readCards();
    const index = cards.findIndex((c) => c.id === input.id);
    if (index === -1) throw new Error('Card not found');
    const updated: Card = { ...cards[index], question, answer };
    cards[index] = updated;
    this.writeCards(cards);
    return updated;
  }

  async deleteCard(cardId: string): Promise<void> {
    this.writeCards(this.readCards().filter((c) => c.id !== cardId));
  }

  async recordReview(cardId: string, currentBox: LeitnerBox, isCorrect: boolean): Promise<Card> {
    const cards = this.readCards();
    const index = cards.findIndex((c) => c.id === cardId);
    if (index === -1) throw new Error('Card not found');
    const nextBox = updateCardBox(currentBox, isCorrect);
    const updated: Card = {
      ...cards[index],
      box: nextBox,
      lastReviewedAt: new Date().toISOString(),
    };
    cards[index] = updated;
    this.writeCards(cards);
    return updated;
  }
}

interface DbDeckRow {
  id: string;
  title: string;
  description: string;
  created_at: string;
}

interface DbCardRow {
  id: string;
  deck_id: string;
  question: string;
  answer: string;
  box: number;
  last_reviewed_at: string | null;
  created_at: string;
}

function mapDeck(row: DbDeckRow): Deck {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    createdAt: row.created_at,
  };
}

function mapCard(row: DbCardRow): Card {
  return {
    id: row.id,
    deckId: row.deck_id,
    question: row.question,
    answer: row.answer,
    box: Math.min(Math.max(row.box, 1), 5) as LeitnerBox,
    lastReviewedAt: row.last_reviewed_at,
    createdAt: row.created_at,
  };
}

export class SupabaseRepository implements StudyRepository {
  async listDecks(): Promise<DeckWithStats[]> {
    const client = supabase!;
    const [{ data: decks, error: deckErr }, { data: cards, error: cardErr }] = await Promise.all([
      client.from('decks').select('*').order('created_at', { ascending: false }),
      client.from('cards').select('id, deck_id, box'),
    ]);
    if (deckErr) throw deckErr;
    if (cardErr) throw cardErr;

    const cardRows = (cards ?? []) as Array<{ id: string; deck_id: string; box: number }>;
    return ((decks ?? []) as DbDeckRow[]).map((row) => {
      const deckCards = cardRows.filter((c) => c.deck_id === row.id);
      return {
        ...mapDeck(row),
        cardCount: deckCards.length,
        masteredCount: deckCards.filter((c) => c.box === 5).length,
      };
    });
  }

  async createDeck(input: CreateDeckInput): Promise<Deck> {
    const check = validateDeckInput(input.title, input.description);
    if (!check.ok) throw new Error(check.error);
    const title = input.title.trim();
    const { data, error } = await supabase!
      .from('decks')
      .insert({ title, description: (input.description ?? '').trim() })
      .select()
      .single();
    if (error) throw error;
    return mapDeck(data as DbDeckRow);
  }

  async deleteDeck(deckId: string): Promise<void> {
    const { error } = await supabase!.from('decks').delete().eq('id', deckId);
    if (error) throw error;
  }

  async listCards(deckId: string): Promise<Card[]> {
    const { data, error } = await supabase!
      .from('cards')
      .select('*')
      .eq('deck_id', deckId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return ((data ?? []) as DbCardRow[]).map(mapCard);
  }

  async createCard(input: CreateCardInput): Promise<Card> {
    const check = validateCardInput(input.question, input.answer);
    if (!check.ok) throw new Error(check.error);
    const question = input.question.trim();
    const answer = input.answer.trim();
    const { data, error } = await supabase!
      .from('cards')
      .insert({ deck_id: input.deckId, question, answer, box: 1 })
      .select()
      .single();
    if (error) throw error;
    return mapCard(data as DbCardRow);
  }

  async updateCard(input: UpdateCardInput): Promise<Card> {
    const check = validateCardInput(input.question, input.answer);
    if (!check.ok) throw new Error(check.error);
    const question = input.question.trim();
    const answer = input.answer.trim();
    const { data, error } = await supabase!
      .from('cards')
      .update({ question, answer })
      .eq('id', input.id)
      .select()
      .single();
    if (error) throw error;
    return mapCard(data as DbCardRow);
  }

  async deleteCard(cardId: string): Promise<void> {
    const { error } = await supabase!.from('cards').delete().eq('id', cardId);
    if (error) throw error;
  }

  async recordReview(cardId: string, currentBox: LeitnerBox, isCorrect: boolean): Promise<Card> {
    const nextBox = updateCardBox(currentBox, isCorrect);
    const { data, error } = await supabase!
      .from('cards')
      .update({ box: nextBox, last_reviewed_at: new Date().toISOString() })
      .eq('id', cardId)
      .select()
      .single();
    if (error) throw error;
    return mapCard(data as DbCardRow);
  }
}

export function createRepository(): StudyRepository {
  return supabase ? new SupabaseRepository() : new LocalStorageRepository();
}
