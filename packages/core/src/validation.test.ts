import { describe, expect, it } from 'vitest';
import { LIMITS, validateCardInput, validateDeckInput } from './validation.js';

describe('validateCardInput', () => {
  it('rejects an empty or whitespace-only front', () => {
    expect(validateCardInput('', 'answer')).toEqual({ ok: false, error: 'Question (front) is required.' });
    expect(validateCardInput('   ', 'answer').ok).toBe(false);
  });

  it('rejects an empty back', () => {
    expect(validateCardInput('question', '  ')).toEqual({ ok: false, error: 'Answer (back) is required.' });
  });

  it('rejects a back longer than the limit and accepts one exactly at the limit', () => {
    expect(validateCardInput('q', 'x'.repeat(LIMITS.cardBack + 1)).ok).toBe(false);
    expect(validateCardInput('q', 'x'.repeat(LIMITS.cardBack)).ok).toBe(true);
  });

  it('rejects a front longer than the limit', () => {
    expect(validateCardInput('x'.repeat(LIMITS.cardFront + 1), 'a').ok).toBe(false);
  });
});

describe('validateDeckInput', () => {
  it('requires a non-empty title within the length limit', () => {
    expect(validateDeckInput('  ').ok).toBe(false);
    expect(validateDeckInput('x'.repeat(LIMITS.deckTitle + 1)).ok).toBe(false);
    expect(validateDeckInput('Spanish verbs').ok).toBe(true);
  });
});
