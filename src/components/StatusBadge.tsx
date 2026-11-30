import type { MedStatus } from "@/lib/data";

const STYLES: Record<MedStatus, { text: string; className: string }> = {
  understood: { text: "✓ Understood", className: "bg-green-100 text-green-800" },
  needs_review: { text: "⚠ Needs review", className: "bg-amber-100 text-amber-900" },
  not_started: { text: "Not started", className: "bg-slate-100 text-slate-600" },
};

export function StatusBadge({ status }: { status: MedStatus }) {
  const s = STYLES[status];
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold ${s.className}`}>
      {s.text}
    </span>
  );
}
