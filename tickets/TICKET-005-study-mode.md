# TICKET-005: Study Mode & Leitner Box Progression

**Status:** Ready  
**Priority:** P0  
**Estimate:** 20 min  

## Description
Implement interactive Study Mode with answer reveal, Correct / Incorrect self-grading, Leitner box promotion/demotion, and session summary.

## Acceptance Criteria
- [ ] Study Mode orders cards by lowest Leitner box first.
- [ ] Question is shown first; Answer and grading buttons appear only after clicking "Reveal Answer".
- [ ] "Correct" advances card box `min(box + 1, 5)`; "Incorrect" resets card box to `1`.
- [ ] Live Leitner box progress and end-of-session accuracy summary are displayed.
