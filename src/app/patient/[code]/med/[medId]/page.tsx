// One medicine card (screen 1) plus teach-back (screen 2).
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPatient, getProgress } from "@/lib/data";
import { cardSpeech, publicKeyPoints } from "@/lib/meds";
import { ReadAloudButton } from "@/components/ReadAloudButton";
import { TeachBack } from "@/components/TeachBack";

export const dynamic = "force-dynamic";

export default async function MedPage({ params }: PageProps<"/patient/[code]/med/[medId]">) {
  const { code, medId } = await params;
  const patient = getPatient(code);
  if (!patient) notFound();
  const all = getProgress(patient.id);
  const index = all.findIndex((p) => p.med.id === medId);
  if (index === -1) notFound();
  const { med, instructions, covered } = all[index];

  // "Next" goes to the next medicine that isn't understood yet, else back to the list.
  const next = [...all.slice(index + 1), ...all.slice(0, index)].find((p) => p.status !== "understood");
  const nextHref = next ? `/patient/${patient.code}/med/${next.med.id}` : `/patient/${patient.code}`;
  const nextLabel = next ? `Next: ${next.med.brand}` : "Back to my medicines";

  return (
    <div className="space-y-6">
      <Link href={`/patient/${patient.code}`} className="text-teal-700 font-medium">← My medicines</Link>

      <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-start gap-4">
          <span className="text-6xl" aria-hidden>{med.emoji}</span>
          <div>
            <h1 className="text-3xl font-bold">{med.brand}</h1>
            <p className="text-slate-500">{med.generic}</p>
          </div>
        </div>

        <div className="mt-4">
          <ReadAloudButton text={cardSpeech(med, instructions)} label="Read this card to me" />
        </div>

        <h2 className="mt-5 text-lg font-bold text-teal-800">What it&apos;s for</h2>
        <p className="text-xl leading-relaxed">{med.whatFor}</p>

        <h2 className="mt-5 text-lg font-bold text-teal-800">Your dose</h2>
        <p className="rounded-xl bg-teal-50 p-3 text-xl font-semibold">{instructions}</p>

        <h2 className="mt-5 text-lg font-bold text-teal-800">How to take it</h2>
        <p className="text-xl leading-relaxed">{med.howToTake}</p>

        <h2 className="mt-5 text-lg font-bold text-amber-800">⚠️ Watch out</h2>
        <ul className="mt-1 list-disc space-y-2 pl-6 text-xl leading-relaxed">
          {med.watchOut.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </article>

      <TeachBack
        patientCode={patient.code}
        medId={med.id}
        brand={med.brand}
        keyPoints={publicKeyPoints(med)}
        initialCovered={covered}
        nextHref={nextHref}
        nextLabel={nextLabel}
      />
    </div>
  );
}
