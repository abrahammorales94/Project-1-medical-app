// Nurse readiness view for one patient (screen 3): status per medicine,
// exactly which points were missed, and every attempt with its transcript.
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { getPatient, getProgress } from "@/lib/data";
import { StatusBadge } from "@/components/StatusBadge";
import { ResetButton } from "@/components/ResetButton";

export const dynamic = "force-dynamic";

const METHOD_LABEL = { voice: "🎤 Spoken", typed: "⌨️ Typed", tap: "👆 Tapped" } as const;
const GRADER_LABEL = { ollama: "local AI", keywords: "keywords", quiz: "quiz" } as const;

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

export default async function NursePatient({ params }: PageProps<"/nurse/[code]">) {
  const { code } = await params;
  const patient = getPatient(code);
  if (!patient) notFound();
  const progress = getProgress(patient.id);
  const understood = progress.filter((p) => p.status === "understood").length;
  const gaps = progress.filter((p) => p.status !== "understood");

  // QR code that opens this patient's page. On a phone, open the nurse page
  // using your computer's network address (not "localhost") so the QR works.
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const patientUrl = `http://${host}/patient/${patient.code}`;
  const qr = await QRCode.toDataURL(patientUrl, { margin: 1, width: 240 });

  return (
    <div className="space-y-6">
      <Link href="/nurse" className="text-teal-700 font-medium">← All patients</Link>

      <section className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{patient.name}</h1>
          <p className="text-slate-600">{patient.age} y/o · {patient.transplant} · Room {patient.room} · {patient.code}</p>
          <p className="mt-3 text-3xl font-bold">
            {understood} / {progress.length}{" "}
            <span className="text-lg font-medium text-slate-600">medicines understood</span>
          </p>
          {gaps.length === 0 ? (
            <p className="mt-2 inline-block rounded-full bg-green-100 px-4 py-1 font-semibold text-green-800">
              ✓ Patient demonstrated understanding of all discharge medicines
            </p>
          ) : (
            <p className="mt-2 text-slate-600">{gaps.length} still to go (see re-teach list below).</p>
          )}
          <div className="mt-4"><ResetButton patientCode={patient.code} /></div>
        </div>
        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
          <img src={qr} alt={`QR code for ${patient.name}'s teach-back page`} width={160} height={160} className="mx-auto" />
          <p className="mt-1 text-xs text-slate-500 break-all max-w-48">{patientUrl}</p>
        </div>
      </section>

      {gaps.length > 0 && (
        <section className="rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
          <h2 className="text-lg font-bold text-amber-900">Re-teach list</h2>
          <ul className="mt-2 space-y-1">
            {gaps.map((g) => (
              <li key={g.med.id}>
                <span className="font-semibold">{g.med.brand}:</span>{" "}
                {g.status === "not_started"
                  ? "not started yet"
                  : g.med.keyPoints.filter((k) => g.missing.includes(k.id)).map((k) => k.label).join(", ")}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Medicines</h2>
        {progress.map((p) => (
          <details key={p.med.id} className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200" open={p.status === "needs_review"}>
            <summary className="flex cursor-pointer items-center gap-3 p-4">
              <span className="text-2xl" aria-hidden>{p.med.emoji}</span>
              <span className="flex-1">
                <span className="block font-semibold">{p.med.brand} <span className="font-normal text-slate-500">({p.med.generic})</span></span>
                <span className="block text-sm text-slate-600">{p.instructions}</span>
              </span>
              <StatusBadge status={p.status} />
            </summary>
            <div className="border-t border-slate-100 p-4">
              <ul className="grid gap-1 sm:grid-cols-2">
                {p.med.keyPoints.map((k) => (
                  <li key={k.id} className={p.covered.includes(k.id) ? "text-green-800" : "text-slate-500"}>
                    {p.covered.includes(k.id) ? "✓" : "○"} {k.label}
                  </li>
                ))}
              </ul>
              <h3 className="mt-4 text-sm font-bold uppercase tracking-wide text-slate-500">
                Attempts ({p.attempts.length})
              </h3>
              {p.attempts.length === 0 ? (
                <p className="text-slate-500">No attempts yet.</p>
              ) : (
                <ol className="mt-2 space-y-3">
                  {p.attempts.map((a) => (
                    <li key={a.id} className="rounded-xl bg-slate-50 p-3">
                      <p className="text-sm text-slate-600">
                        {formatTime(a.createdAt)} · {METHOD_LABEL[a.method]} · checked by {GRADER_LABEL[a.grader]}
                      </p>
                      <p className="mt-1 italic">“{a.transcript}”</p>
                      <p className="mt-1 text-sm">
                        {a.pointsChecked.map((id) => {
                          const k = p.med.keyPoints.find((x) => x.id === id);
                          const got = a.pointsHit.includes(id);
                          return (
                            <span key={id} className={`mr-2 inline-block rounded px-2 py-0.5 ${got ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"}`}>
                              {got ? "✓" : "✗"} {k?.label ?? id}
                            </span>
                          );
                        })}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}
