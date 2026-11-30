import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-bold">Know your medicines before you go home</h1>
        <p className="mt-2 text-lg text-slate-600">
          Patients learn each discharge medicine, then explain it back in their own words. Nurses see
          exactly what each patient understood, and re-teach only the gaps.
        </p>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/patient" className="rounded-2xl bg-teal-700 p-6 text-white shadow hover:bg-teal-800">
          <p className="text-4xl">🧑‍🦽</p>
          <p className="mt-2 text-2xl font-bold">I&apos;m a patient</p>
          <p className="mt-1 text-teal-50">Learn your medicines and teach them back.</p>
        </Link>
        <Link href="/nurse" className="rounded-2xl bg-white p-6 shadow ring-1 ring-slate-200 hover:ring-teal-600">
          <p className="text-4xl">🩺</p>
          <p className="mt-2 text-2xl font-bold">I&apos;m a nurse</p>
          <p className="mt-1 text-slate-600">See who is ready for discharge and what to re-teach.</p>
        </Link>
      </div>
    </div>
  );
}
