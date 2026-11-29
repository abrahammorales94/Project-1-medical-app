# Architecture (prototype)

Tracks issue #1. This is the free, local MVP stack.

| Part | Prototype choice | Where in the code |
|---|---|---|
| App | Next.js (App Router, TypeScript), Tailwind CSS | `src/app` |
| Database | SQLite file via `better-sqlite3`, auto-created and seeded with fake patients | `src/lib/db.ts`, `src/lib/seed.ts` |
| Medicine content | Plain-language cards, key points, keywords, and quiz questions in code | `src/lib/meds.ts` |
| Read-aloud | Browser `speechSynthesis` | `src/components/ReadAloudButton.tsx` |
| Speech-to-text | Browser `SpeechRecognition` (Chrome/Edge) | `src/components/TeachBack.tsx` |
| Answer checking | Ollama local model if running, else keyword matching | `src/lib/grade.ts` |
| Tap fallback | One multiple-choice question per key point, checked on the server | `src/app/api/quiz/route.ts` |
| Proof record | Every attempt saved with transcript, points checked/hit, grader, timestamp | `attempts` table |

## How teach-back works

- Each medicine has 2 to 4 **key points** (for Prograf: prevents rejection, every 12 hours, no
  grapefruit, dose after lab draw on lab days).
- A medicine is **understood** once every key point has been covered in some attempt (voice, typed,
  or tapped). Each retry only checks the points still missing, and the app re-teaches those first.
- Status per medicine: **not started** (no attempts), **needs review** (attempted, points missing),
  **understood**.

## Deliberate simplifications (to revisit)

- **SQLite via better-sqlite3 instead of Prisma.** Fewer steps for a first project (no code
  generation or migrations). Moving to Prisma + PostgreSQL later is straightforward because all
  database access lives in `src/lib/data.ts`.
- **No nurse login yet**, and patient links are not time-limited. Fine for fake data on localhost.
- **Transcripts only, no audio recordings** saved yet. Recording playback (MediaRecorder) is a
  follow-up.
- Keyword matching is crude: it can miss correct answers phrased differently, and can give credit
  when a keyword appears in a wrong statement. Ollama grading is better; a nurse should still review.

## Before any real patient (go-live)

Swap every part that touches patient data to vendors that sign a HIPAA BAA, as described in issue #1:
browser speech → Amazon Transcribe; Ollama → Claude on Amazon Bedrock; SQLite → PostgreSQL;
local files → encrypted S3; localhost → AWS hosting; plus nurse login with MFA, short-lived patient
QR links, audit logging, and pharmacist review of all card content.
