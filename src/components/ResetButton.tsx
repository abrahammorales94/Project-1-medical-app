"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// Clears a fake patient's attempts so you can run the demo again.
export function ResetButton({ patientCode }: { patientCode: string }) {
  const router = useRouter();
  const [armed, setArmed] = useState(false);

  async function reset() {
    await fetch("/api/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patientCode }),
    });
    setArmed(false);
    router.refresh();
  }

  return armed ? (
    <span className="inline-flex gap-2">
      <button type="button" onClick={reset} className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white">
        Yes, clear all attempts
      </button>
      <button type="button" onClick={() => setArmed(false)} className="rounded-lg bg-slate-100 px-3 py-2 text-sm">
        Cancel
      </button>
    </span>
  ) : (
    <button type="button" onClick={() => setArmed(true)} className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700 hover:bg-slate-200">
      Reset demo for this patient
    </button>
  );
}
