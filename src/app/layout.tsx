import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedTeach: discharge medicine teach-back",
  description: "Prototype: teach patients their discharge medicines and show the nurse what they understood.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <div className="bg-amber-100 text-amber-900 text-center text-sm px-3 py-1.5">
          Prototype with <strong>fake patients only</strong>. Not for real patient care. Card content needs pharmacist review.
        </div>
        <header className="bg-white border-b border-slate-200">
          <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold text-teal-700">
              💊 MedTeach
            </Link>
            <nav className="flex gap-4 text-sm font-medium text-slate-600">
              <Link href="/patient" className="hover:text-teal-700">Patient</Link>
              <Link href="/nurse" className="hover:text-teal-700">Nurse</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
