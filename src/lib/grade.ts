// ---------------------------------------------------------------------------
// Teach-back grading
// ---------------------------------------------------------------------------
// 1. If Ollama is running on this computer, ask a local AI model which key
//    points the patient explained. Nothing leaves your computer.
// 2. If Ollama is not running (or fails), fall back to keyword matching.
// ---------------------------------------------------------------------------
import "server-only";
import type { KeyPoint, Med } from "./meds";

const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "llama3.2";

export type GradeResult = {
  hit: string[];
  feedback: string;
  grader: "ollama" | "keywords";
};

/** Lowercase, drop punctuation, single spaces, padded so we can match whole words. */
function normalize(text: string): string {
  return (
    " " +
    text
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9' ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() +
    " "
  );
}

export function gradeWithKeywords(transcript: string, points: KeyPoint[]): string[] {
  const said = normalize(transcript);
  return points
    .filter((p) => p.keywords.some((k) => said.includes(normalize(k))))
    .map((p) => p.id);
}

export async function ollamaStatus(): Promise<{ available: boolean; model: string }> {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) return { available: false, model: OLLAMA_MODEL };
    const data = (await res.json()) as { models?: { name: string }[] };
    const names = (data.models ?? []).map((m) => m.name);
    const available = names.some((n) => n === OLLAMA_MODEL || n.startsWith(`${OLLAMA_MODEL}:`));
    return { available, model: OLLAMA_MODEL };
  } catch {
    return { available: false, model: OLLAMA_MODEL };
  }
}

async function gradeWithOllama(
  transcript: string,
  med: Med,
  points: KeyPoint[],
): Promise<{ hit: string[]; feedback: string } | null> {
  const checklist = points.map((p) => `- id "${p.id}": ${p.teach}`).join("\n");
  const prompt = `You are helping a nurse check a patient's "teach-back" about a discharge medicine.
The patient was asked to explain, in their own words, the medicine ${med.brand} (${med.generic}).

Key points to check:
${checklist}

What the patient said (from speech-to-text, may have small errors):
"""${transcript}"""

Rules:
- A key point is covered only if the patient clearly expressed that idea in their own words. Simple words and imperfect grammar are fine.
- If the patient said something wrong or the opposite of a key point, it is NOT covered.
- Do not give credit for points the patient did not mention.

Reply with JSON only, like:
{"covered": ["id1", "id2"], "feedback": "One short, kind sentence for the patient."}`;

  try {
    const res = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        format: "json",
        stream: false,
        options: { temperature: 0 },
      }),
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { response?: string };
    const parsed = JSON.parse(data.response ?? "{}") as { covered?: unknown; feedback?: unknown };
    const valid = new Set(points.map((p) => p.id));
    const hit = Array.isArray(parsed.covered)
      ? [...new Set(parsed.covered.filter((id): id is string => typeof id === "string" && valid.has(id)))]
      : [];
    const feedback = typeof parsed.feedback === "string" ? parsed.feedback.slice(0, 300) : "";
    return { hit, feedback };
  } catch {
    return null;
  }
}

export async function gradeTeachBack(
  transcript: string,
  med: Med,
  points: KeyPoint[],
): Promise<GradeResult> {
  const status = await ollamaStatus();
  if (status.available) {
    const result = await gradeWithOllama(transcript, med, points);
    if (result) return { ...result, grader: "ollama" };
  }
  const hit = gradeWithKeywords(transcript, points);
  const feedback =
    hit.length === points.length
      ? "Great job! You explained everything."
      : hit.length > 0
        ? "Good start! Let's go over the parts you missed."
        : "Let's go over this medicine together and try again.";
  return { hit, feedback, grader: "keywords" };
}
