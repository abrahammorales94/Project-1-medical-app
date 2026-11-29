// POST /api/quiz
// Body: { patientCode, medId, pointId, choice }
// Tap-to-answer fallback: checks one multiple-choice answer and saves it.
import { NextResponse } from "next/server";
import { getMedProgress, getPatient, saveAttempt } from "@/lib/data";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    patientCode?: string;
    medId?: string;
    pointId?: string;
    choice?: number;
  };
  const patient = body.patientCode ? getPatient(body.patientCode) : undefined;
  if (!patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });
  const progress = body.medId ? getMedProgress(patient.id, body.medId) : undefined;
  if (!progress) return NextResponse.json({ error: "Medicine not on this patient's list" }, { status: 404 });
  const point = progress.med.keyPoints.find((k) => k.id === body.pointId);
  if (!point || typeof body.choice !== "number" || !point.quiz.options[body.choice]) {
    return NextResponse.json({ error: "Invalid answer" }, { status: 400 });
  }

  const correct = body.choice === point.quiz.answer;
  saveAttempt({
    patientId: patient.id,
    medId: progress.med.id,
    method: "tap",
    transcript: `Q: ${point.quiz.question} — tapped: "${point.quiz.options[body.choice]}"`,
    pointsChecked: [point.id],
    pointsHit: correct ? [point.id] : [],
    grader: "quiz",
  });

  const updated = getMedProgress(patient.id, progress.med.id)!;
  return NextResponse.json({ correct, covered: updated.covered, status: updated.status });
}
