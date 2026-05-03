# Code Review Request: Submission Confirmation Dialog

## Changes
- Added a confirmation dialog to the test interface to prevent accidental submissions.
- The dialog shows the count of answered vs total questions.
- Integrated logic to handle both guests (showing auth modal after confirmation) and authenticated users (direct submission after confirmation).
- Improved accessibility with ARIA labels on palette toggle buttons.
- Followed the "SCOREVAULT" emerald theme for the dialog design.

## File Modified
- `src/app/tests/paper/[id]/start/test-interface.tsx`
