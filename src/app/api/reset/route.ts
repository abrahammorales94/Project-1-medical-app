// POST /api/reset  Body: { patientCode }
// Clears a fake patient's teach-back attempts so the demo can start over.
import { NextResponse } from "next/server";
import { getPatient, resetAttempts } from "@/lib/data";

export async function POST(request: Request) {
  const body = (await request.json()) as { patientCode?: string };
  const patient = body.patientCode ? getPatient(body.patientCode) : undefined;
  if (!patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });
  resetAttempts(patient.id);
  return NextResponse.json({ ok: true });
}
