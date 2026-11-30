// In real use the patient scans a QR code at the bedside and lands straight
// on their own page. For the demo, pick one of the fake patients.
import Link from "next/link";
import { listPatients } from "@/lib/data";

export const dynamic = "force-dynamic";

export default function PickPatient() {
  const patients = listPatients();
  return (
    <div>
      <h1 className="text-2xl font-bold">Choose a demo patient</h1>
      <p className="mt-1 text-slate-600">
        In the real app, the patient scans a QR code at the bedside instead.
      </p>
      <ul className="mt-4 space-y-3">
        {patients.map((p) => (
          <li key={p.code}>
            <Link
              href={`/patient/${p.code}`}
              className="block rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 hover:ring-teal-600"
            >
              <p className="text-xl font-semibold">{p.name}</p>
              <p className="text-slate-600">{p.transplant} · Room {p.room}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
