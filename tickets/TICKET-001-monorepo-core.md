# TICKET-001: Monorepo & Shared Core Package (`@studysprint/core`)

**Status:** Ready  
**Priority:** P0  
**Estimate:** 15 min  

## Description
Set up the npm workspaces monorepo and create `@studysprint/core` containing shared TypeScript domain types (`Deck`, `Card`, `LeitnerBox`, `StudySessionStats`) and the core Leitner System logic.

## Acceptance Criteria
- [x] Root `package.json` configured with `workspaces: ["apps/*", "packages/*"]`.
- [ ] `packages/core/src/leitner.ts` implements `updateCardBox(currentBox, isCorrect)`, `getBoxDistribution(cards)`, and `sortCardsForStudy(cards)`.
- [ ] TypeScript compiles cleanly with zero errors.
