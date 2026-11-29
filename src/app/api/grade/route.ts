// POST /api/grade
// Body: { patientCode, medId, transcript, method: "voice" | "typed" }
// Grades a spoken or typed teach-back against the key points the patient
// has NOT covered yet, saves the attempt, and returns the result.
import { NextResponse } from "next/server";
import { getMedProgress, getPatient, saveAttempt } from "@/lib/data";
import { gradeTeachBack } from "@/lib/grade";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    patientCode?: string;
    medId?: string;
    transcript?: string;
    method?: string;
  };
  const transcript = (body.transcript ?? "").trim().slice(0, 4000);
  const method = body.method === "voice" ? "voice" : "typed";

  const patient = body.patientCode ? getPatient(body.patientCode) : undefined;
  if (!patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });
  const progress = body.medId ? getMedProgress(patient.id, body.medId) : undefined;
  if (!progress) return NextResponse.json({ error: "Medicine not on this patient's list" }, { status: 404 });
  if (!transcript) return NextResponse.json({ error: "Please say or type an answer first" }, { status: 400 });

  // Only check what's still missing, so retries focus on the gaps.
  const toCheck = progress.med.keyPoints.filter((k) => progress.missing.includes(k.id));
  const points = toCheck.length > 0 ? toCheck : progress.med.keyPoints;

  const result = await gradeTeachBack(transcript, progress.med, points);

  saveAttempt({
    patientId: patient.id,
    medId: progress.med.id,
    method,
    transcript,
    pointsChecked: points.map((p) => p.id),
    pointsHit: result.hit,
    grader: result.grader,
    feedback: result.feedback,
  });

  const updated = getMedProgress(patient.id, progress.med.id)!;
  return NextResponse.json({
    checked: points.map((p) => p.id),
    hit: result.hit,
    feedback: result.feedback,
    grader: result.grader,
    covered: updated.covered,
    status: updated.status,
  });
}
