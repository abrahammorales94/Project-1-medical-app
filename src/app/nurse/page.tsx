// Nurse view: every (fake) patient and how ready they are for discharge.
import Link from "next/link";
import { getProgress, listPatients } from "@/lib/data";
import { ollamaStatus } from "@/lib/grade";

export const dynamic = "force-dynamic";

export default async function NurseHome() {
  const patients = listPatients().map((p) => {
    const progress = getProgress(p.id);
    return {
      ...p,
      total: progress.length,
      understood: progress.filter((m) => m.status === "understood").length,
      needsReview: progress.filter((m) => m.status === "needs_review").length,
    };
  });
  const ai = await ollamaStatus();

  return (
    <div>
      <h1 className="text-2xl font-bold">Discharge readiness</h1>
      <p className="mt-1 text-sm text-slate-600">
        Answer checker:{" "}
        {ai.available ? (
          <span className="font-semibold text-green-700">local AI (Ollama, {ai.model})</span>
        ) : (
          <span className="font-semibold text-slate-800">
            keyword matching (start Ollama with model “{ai.model}” for AI checking)
          </span>
        )}
      </p>

      <div className="mt-4 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-sm text-slate-600">
            <tr>
              <th className="p-3">Patient</th>
              <th className="p-3">Understood</th>
              <th className="p-3 hidden sm:table-cell">Needs review</th>
              <th className="p-3">Ready?</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.code} className="border-t border-slate-100">
                <td className="p-3">
                  <Link href={`/nurse/${p.code}`} className="font-semibold text-teal-700 hover:underline">
                    {p.name}
                  </Link>
                  <p className="text-sm text-slate-500">{p.transplant} · {p.room} · {p.code}</p>
                </td>
                <td className="p-3">{p.understood} / {p.total}</td>
                <td className="p-3 hidden sm:table-cell">{p.needsReview}</td>
                <td className="p-3">
                  {p.understood === p.total ? (
                    <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">Ready</span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">Not yet</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
