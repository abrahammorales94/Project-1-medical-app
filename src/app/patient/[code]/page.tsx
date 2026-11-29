// The patient's medicine list, with progress for each one.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPatient, getProgress } from "@/lib/data";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function PatientHome({ params }: PageProps<"/patient/[code]">) {
  const { code } = await params;
  const patient = getPatient(code);
  if (!patient) notFound();
  const progress = getProgress(patient.id);
  const done = progress.filter((p) => p.status === "understood").length;
  const firstName = patient.name.split(" ")[0];

  return (
    <div>
      <h1 className="text-3xl font-bold">Hi {firstName} 👋</h1>
      <p className="mt-1 text-lg text-slate-600">
        You are going home on {progress.length} medicines. Tap each one to learn it, then explain it back.
      </p>

      <div className="mt-4">
        <div className="flex justify-between text-sm font-medium text-slate-600">
          <span>Your progress</span>
          <span>{done} of {progress.length} done</span>
        </div>
        <div className="mt-1 h-4 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-green-600 transition-all" style={{ width: `${(done / Math.max(progress.length, 1)) * 100}%` }} />
        </div>
      </div>

      {done === progress.length && progress.length > 0 && (
        <p className="mt-4 rounded-xl bg-green-100 p-4 text-lg font-semibold text-green-800">
          🎉 Great work! You explained all your medicines. Your nurse can see this.
        </p>
      )}

      <ul className="mt-5 space-y-3">
        {progress.map(({ med, instructions, status }) => (
          <li key={med.id}>
            <Link
              href={`/patient/${patient.code}/med/${med.id}`}
              className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 hover:ring-teal-600"
            >
              <span className="text-4xl" aria-hidden>{med.emoji}</span>
              <span className="flex-1">
                <span className="block text-xl font-semibold">{med.brand}</span>
                <span className="block text-slate-600">{instructions}</span>
              </span>
              <StatusBadge status={status} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
