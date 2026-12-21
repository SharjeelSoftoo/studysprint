/**
 * Input validation shared by the UI and the storage layer.
 * Limits match the CHECK constraints in supabase/migrations.
 */
export const LIMITS = {
  deckTitle: 80,
  deckDescription: 200,
  cardFront: 200,
  cardBack: 500,
} as const;

export type ValidationResult = { ok: true } | { ok: false; error: string };

const ok: ValidationResult = { ok: true };
const fail = (error: string): ValidationResult => ({ ok: false, error });

export function validateDeckInput(title: string, description = ''): ValidationResult {
  const t = title.trim();
  if (!t) return fail('Deck title is required.');
  if (t.length > LIMITS.deckTitle) {
    return fail(`Deck title must be ${LIMITS.deckTitle} characters or fewer.`);
  }
  if (description.trim().length > LIMITS.deckDescription) {
    return fail(`Description must be ${LIMITS.deckDescription} characters or fewer.`);
  }
  return ok;
}

export function validateCardInput(front: string, back: string): ValidationResult {
  const q = front.trim();
  const a = back.trim();
  if (!q) return fail('Question (front) is required.');
  if (!a) return fail('Answer (back) is required.');
  if (q.length > LIMITS.cardFront) {
    return fail(`Question must be ${LIMITS.cardFront} characters or fewer.`);
  }
  if (a.length > LIMITS.cardBack) {
    return fail(`Answer must be ${LIMITS.cardBack} characters or fewer.`);
  }
  return ok;
}
