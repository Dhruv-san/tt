# SCOREVAULT: Comprehensive Codebase & Logic Analysis

This report provides a detailed breakdown of the SCOREVAULT platform to assist in migrating the database and core logic to a new UI and backend.

## 1. Feature Map
The platform is a high-performance exam preparation engine with three primary user contexts:

### Student Experience
- **Test Interface**: A React-based simulation of competitive exams with a question palette, timers, and "Mark for Review" functionality.
- **Intelligence Dashboard**: ML-inspired analytics that visualize subject-wise mastery, confidence levels, and improvement trends.
- **Leaderboard**: Global ranking system based on cumulative scores.
- **PYQ Vault**: Access to categorized Previous Year Question papers.
- **Subject Practice**: Targeted revision modules for specific academic areas.

### Administrator Experience
- **Test Management**: Full CRUD for tests, including support for negative marking and custom durations.
- **Bulk Operations**: JSON-based bulk question import and topic/tag updates.
- **Asset Control**: Cloudinary-integrated image and diagram management for questions.

---

## 2. Database Schema (Prisma)
Everything is stored in a PostgreSQL database (Prisma ORM).

| Table | Purpose | Key Fields |
| :--- | :--- | :--- |
| **User** | Profile & Gamification | `role`, `cumulativeScore`, `xp`, `level`, `currentStreak`, `lastTestDate` |
| **Test** | Paper Definition | `category`, `type`, `duration`, `totalMarks`, `hasNegativeMarking`, `negativeMarkingValue` |
| **Question** | Content Atoms | `text`, `options` (Array), `correctOption` (Int), `marks`, `subject`, `topic`, `explanation` |
| **Attempt** | Session Logs | `answers` (JSONB), `score`, `correctCount`, `incorrectCount`, `timeTaken` |
| **Subject/Exam**| Taxonomy | `name`, `slug`, `icon` |

---

## 3. Core Logic (The Engines)
To transfer the backend, you must port these logic files (found in `src/lib/`):

### A. Scoring Engine (`test-actions.ts`)
- **Submission Logic**: Intercepts the `answers` map from the UI.
- **Scoring**: Calculates `Score = (Correct * Marks) - (Incorrect * (Marks * NegativeValue))`.
- **Atomic Persistence**: Uses a DB transaction to save the `Attempt` and increment `User.cumulativeScore`.

### B. Intelligence Engine (`analytics.ts`)
- **Aggregation**: Iterates through all historical `Attempts` for a user.
- **Metrics**:
  - **Subject Accuracy**: Percentage of correct answers per subject.
  - **Confidence Score**: Weighted average of performance, trend, and consistency.
  - **Time Efficiency**: Average time spent vs. target time.

### C. Improvement Engine (`improvement-engine.ts`)
- Identifies academic weaknesses where accuracy is < 50%.
- Generates personalized "Action Plans" (remedial feedback).

### D. Mistake Analyzer (`mistake-analyzer.ts`)
- Provides heuristic feedback (e.g., "You are rushing," or "You are second-guessing yourself") based on performance patterns.

---

## 4. UI & Page Map (`src/app/`)
| Route | Page Logic |
| :--- | :--- |
| `/` | Landing with Exam Categories (`EXAM_CATEGORIES` in `constants.ts`) |
| `/tests/paper/[id]/start` | **TestInterface**: Client-side state machine for the exam. |
| `/tests/paper/results` | **ResultsPage**: Aggregates Intelligence Engine outputs. |
| `/dashboard` | Student hub with Recharts (optional) or Progress bars. |
| `/admin/tests/[id]` | Admin console for bulk question management. |

---

## 5. Migration Strategy
1. **Database**: Export PostgreSQL data. Note that `Attempt.answers` is a JSONB blob.
2. **Assets**: Retain Cloudinary for images/PDFs or migrate the `imageUrl` and `pdfUrl` fields.
3. **API Layer**: Convert Server Actions in `src/lib/actions` into REST or GraphQL endpoints.
4. **Auth**: The system uses **NextAuth v4**. Ensure the new backend correctly handles CUIDs or UUIDs for User IDs.
