// Small helper functions for reading and writing the database.
import "server-only";
import { db } from "./db";
import { getMed, type Med } from "./meds";

export type Patient = {
  id: number;
  code: string;
  name: string;
  age: number;
  transplant: string;
  room: string;
};

export type Attempt = {
  id: number;
  medId: string;
  method: "voice" | "typed" | "tap";
  transcript: string;
  pointsChecked: string[];
  pointsHit: string[];
  grader: "ollama" | "keywords" | "quiz";
  feedback: string;
  createdAt: string;
};

export type MedStatus = "not_started" | "needs_review" | "understood";

export type MedProgress = {
  med: Med;
  instructions: string;
  status: MedStatus;
  covered: string[];
  missing: string[];
  attempts: Attempt[];
};

export function listPatients(): Patient[] {
  return db.prepare("SELECT * FROM patients ORDER BY code").all() as Patient[];
}

export function getPatient(code: string): Patient | undefined {
  return db.prepare("SELECT * FROM patients WHERE code = ?").get(code) as Patient | undefined;
}

function rowToAttempt(r: Record<string, unknown>): Attempt {
  return {
    id: r.id as number,
    medId: r.med_id as string,
    method: r.method as Attempt["method"],
    transcript: r.transcript as string,
    pointsChecked: JSON.parse(r.points_checked as string),
    pointsHit: JSON.parse(r.points_hit as string),
    grader: r.grader as Attempt["grader"],
    feedback: r.feedback as string,
    createdAt: r.created_at as string,
  };
}

/** Progress for every med on a patient's discharge list. */
export function getProgress(patientId: number): MedProgress[] {
  const rows = db
    .prepare("SELECT med_id, instructions FROM patient_meds WHERE patient_id = ? ORDER BY sort_order")
    .all(patientId) as { med_id: string; instructions: string }[];
  const attempts = (
    db
      .prepare("SELECT * FROM attempts WHERE patient_id = ? ORDER BY created_at, id")
      .all(patientId) as Record<string, unknown>[]
  ).map(rowToAttempt);

  return rows.flatMap((row) => {
    const med = getMed(row.med_id);
    if (!med) return [];
    const medAttempts = attempts.filter((a) => a.medId === med.id);
    const hit = new Set(medAttempts.flatMap((a) => a.pointsHit));
    const covered = med.keyPoints.filter((k) => hit.has(k.id)).map((k) => k.id);
    const missing = med.keyPoints.filter((k) => !hit.has(k.id)).map((k) => k.id);
    const status: MedStatus =
      medAttempts.length === 0 ? "not_started" : missing.length === 0 ? "understood" : "needs_review";
    return [{ med, instructions: row.instructions, status, covered, missing, attempts: medAttempts }];
  });
}

export function getMedProgress(patientId: number, medId: string): MedProgress | undefined {
  return getProgress(patientId).find((p) => p.med.id === medId);
}

export function saveAttempt(a: {
  patientId: number;
  medId: string;
  method: Attempt["method"];
  transcript: string;
  pointsChecked: string[];
  pointsHit: string[];
  grader: Attempt["grader"];
  feedback?: string;
}) {
  db.prepare(
    `INSERT INTO attempts (patient_id, med_id, method, transcript, points_checked, points_hit, grader, feedback)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    a.patientId,
    a.medId,
    a.method,
    a.transcript,
    JSON.stringify(a.pointsChecked),
    JSON.stringify(a.pointsHit),
    a.grader,
    a.feedback ?? "",
  );
}

export function resetAttempts(patientId: number) {
  db.prepare("DELETE FROM attempts WHERE patient_id = ?").run(patientId);
}
