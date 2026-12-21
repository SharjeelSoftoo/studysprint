import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { LocalStorageRepository } from '../lib/storage';

describe('StudySprint Application', () => {
  it('validates empty deck title, creates a deck, and deletes it', async () => {
    const user = userEvent.setup();
    render(<App repository={new LocalStorageRepository()} />);

    // Submitting empty title shows validation error
    await user.click(screen.getByRole('button', { name: /create deck/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/please enter a deck title/i);

    // Create a valid deck
    await user.type(screen.getByLabelText(/deck title/i), 'React Fundamentals');
    await user.type(screen.getByLabelText(/description/i), 'Hooks and state');
    await user.click(screen.getByRole('button', { name: /create deck/i }));

    expect(await screen.findByText('React Fundamentals')).toBeInTheDocument();
    expect(screen.getByText('Hooks and state')).toBeInTheDocument();

    // Delete the deck
    await user.click(screen.getByRole('button', { name: /delete deck react fundamentals/i }));
    await waitFor(() => {
      expect(screen.queryByText('React Fundamentals')).not.toBeInTheDocument();
    });
  });

  it('adds, edits, and deletes flashcards inside a deck', async () => {
    const user = userEvent.setup();
    const repo = new LocalStorageRepository();
    await repo.createDeck({ title: 'TypeScript', description: 'Types and generics' });

    render(<App repository={repo} />);

    // Open deck
    await user.click(await screen.findByText('TypeScript'));
    expect(await screen.findByText(/this deck has no flashcards yet/i)).toBeInTheDocument();

    // Add card
    await user.click(screen.getByRole('button', { name: /add card/i }));
    const modal = screen.getByRole('dialog');
    await user.type(within(modal).getByLabelText(/question/i), 'What is unknown?');
    await user.type(within(modal).getByLabelText(/answer/i), 'Type-safe top type');
    await user.click(within(modal).getByRole('button', { name: /^add card$/i }));

    expect(await screen.findByText('What is unknown?')).toBeInTheDocument();
    expect(screen.getByText('Type-safe top type')).toBeInTheDocument();
    expect(screen.getByTestId('box-1-count')).toHaveTextContent('1');

    // Edit card
    await user.click(screen.getByRole('button', { name: /edit card what is unknown\?/i }));
    const questionInput = screen.getByLabelText(/question/i);
    await user.clear(questionInput);
    await user.type(questionInput, 'What is the unknown type?');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByText('What is the unknown type?')).toBeInTheDocument();

    // Delete card
    await user.click(
      screen.getByRole('button', { name: /delete card what is the unknown type\?/i })
    );
    await waitFor(() => {
      expect(screen.queryByText('What is the unknown type?')).not.toBeInTheDocument();
    });
  });

  it('runs Study Mode: reveals answers, updates Leitner boxes, and shows session summary', async () => {
    const user = userEvent.setup();
    const repo = new LocalStorageRepository();
    const deck = await repo.createDeck({ title: 'Algorithms', description: 'Big-O' });
    await repo.createCard({
      deckId: deck.id,
      question: 'Binary search complexity?',
      answer: 'O(log n)',
    });
    const secondCard = await repo.createCard({
      deckId: deck.id,
      question: 'Hash map average lookup?',
      answer: 'O(1)',
    });
    // Promote second card to Box 3 so we can test demotion to Box 1 on incorrect answer
    await repo.recordReview(secondCard.id, 2, true);

    render(<App repository={repo} />);

    await user.click(await screen.findByText('Algorithms'));
    await user.click(await screen.findByRole('button', { name: /study deck \(2\)/i }));

    // Card 1 (Box 1) appears first
    expect(screen.getByText('Binary search complexity?')).toBeInTheDocument();
    expect(screen.queryByText('O(log n)')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reveal answer/i }));
    expect(screen.getByText('O(log n)')).toBeInTheDocument();

    // Mark Card 1 correct -> advances to Box 2
    await user.click(screen.getByRole('button', { name: /correct \(box 2\)/i }));

    // Card 2 (Box 3) appears next
    expect(await screen.findByText('Hash map average lookup?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /reveal answer/i }));

    // Mark Card 2 incorrect -> resets to Box 1
    await user.click(screen.getByRole('button', { name: /incorrect \(box 1\)/i }));

    // Session summary appears
    expect(await screen.findByText(/session complete!/i)).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();

    // Return to deck and verify Leitner box counts updated: 1 card in Box 1, 1 card in Box 2
    await user.click(screen.getByRole('button', { name: /back to deck/i }));
    expect(await screen.findByTestId('box-1-count')).toHaveTextContent('1');
    expect(screen.getByTestId('box-2-count')).toHaveTextContent('1');
  });

  it('blocks saving a card with an empty front and shows a validation error', async () => {
    const user = userEvent.setup();
    const repo = new LocalStorageRepository();
    await repo.createDeck({ title: 'Biology' });

    render(<App repository={repo} />);
    await user.click(await screen.findByText('Biology'));
    await user.click(screen.getByRole('button', { name: /add card/i }));

    const modal = screen.getByRole('dialog');
    await user.type(within(modal).getByLabelText(/answer/i), 'Mitochondria');
    await user.click(within(modal).getByRole('button', { name: /^add card$/i }));

    expect(within(modal).getByRole('alert')).toHaveTextContent(/question \(front\) is required/i);
    expect(await repo.listCards((await repo.listDecks())[0].id)).toHaveLength(0);
  });

  it('rejects an over-length answer at the storage layer', async () => {
    const repo = new LocalStorageRepository();
    const deck = await repo.createDeck({ title: 'Limits' });
    await expect(
      repo.createCard({ deckId: deck.id, question: 'Q', answer: 'x'.repeat(501) })
    ).rejects.toThrow(/500 characters or fewer/);
  });
});
