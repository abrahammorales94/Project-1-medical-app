"use client";

// ---------------------------------------------------------------------------
// Teach-back: the patient explains the medicine in their own words.
//   - Talk: the browser turns speech into text (best in Chrome or Edge).
//   - Type: the same box can be typed into.
//   - Tap: multiple-choice questions for any point still missing.
// Missed points are re-taught and asked again until every point is covered.
// ---------------------------------------------------------------------------
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { PublicKeyPoint } from "@/lib/meds";
import { ReadAloudButton } from "./ReadAloudButton";

// Minimal types for the browser speech recognition API.
type RecognitionResultEvent = {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
};
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};
type RecognitionCtor = new () => Recognition;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

type GradeResponse = {
  checked: string[];
  hit: string[];
  feedback: string;
  grader: "ollama" | "keywords";
  covered: string[];
};

export function TeachBack(props: {
  patientCode: string;
  medId: string;
  brand: string;
  keyPoints: PublicKeyPoint[];
  initialCovered: string[];
  nextHref: string;
  nextLabel: string;
}) {
  const { patientCode, medId, brand, keyPoints, nextHref, nextLabel } = props;
  const [covered, setCovered] = useState<string[]>(props.initialCovered);
  const [mode, setMode] = useState<"talk" | "tap">("talk");
  const [text, setText] = useState("");
  const [usedVoice, setUsedVoice] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GradeResponse | null>(null);
  const recognitionRef = useRef<Recognition | null>(null);
  const baseTextRef = useRef("");

  const missing = keyPoints.filter((k) => !covered.includes(k.id));
  const done = missing.length === 0;
  const firstTry = covered.length === 0 && !result;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only known in the browser
    setVoiceSupported(getRecognitionCtor() !== null && window.isSecureContext);
    return () => recognitionRef.current?.stop();
  }, []);

  function startListening() {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    setError("");
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    baseTextRef.current = text ? text.trim() + " " : "";
    rec.onresult = (e) => {
      let finalText = "";
      let interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript + " ";
        else interim += r[0].transcript;
      }
      setText((baseTextRef.current + finalText + interim).replace(/\s+/g, " "));
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed") setError("The microphone is blocked. Allow it in your browser, or type your answer.");
      else if (e.error !== "no-speech" && e.error !== "aborted") setError(`Voice problem: ${e.error}. You can type instead.`);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setUsedVoice(true);
    setListening(true);
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  async function checkAnswer() {
    stopListening();
    if (!text.trim()) {
      setError("Please say or type your answer first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientCode, medId, transcript: text, method: usedVoice ? "voice" : "typed" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setResult(data as GradeResponse);
      setCovered(data.covered);
      setText("");
      setUsedVoice(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const question = firstTry
    ? `In your own words, tell me about ${brand}: what is it for, how do you take it, and what should you watch out for?`
    : `Tell me again about ${brand}, including: ${missing.map((k) => k.label.toLowerCase()).join("; ")}.`;

  return (
    <section className="rounded-2xl border-2 border-teal-600 bg-white p-5 shadow-sm">
      <h2 className="text-2xl font-bold">🗣️ Teach it back</h2>

      {/* Checklist of key points */}
      <ul className="mt-3 space-y-1">
        {keyPoints.map((k) => (
          <li key={k.id} className="flex items-center gap-2 text-lg">
            <span aria-hidden>{covered.includes(k.id) ? "✅" : "⬜"}</span>
            <span className={covered.includes(k.id) ? "text-green-800" : "text-slate-500"}>
              {covered.includes(k.id) ? k.label : "Not covered yet"}
            </span>
          </li>
        ))}
      </ul>

      {/* Result of the last try */}
      {result && (
        <div className="mt-4 rounded-xl bg-slate-50 p-4">
          {result.feedback && <p className="text-lg font-medium">{result.feedback}</p>}
          <ul className="mt-2 space-y-2">
            {result.checked.map((id) => {
              const k = keyPoints.find((p) => p.id === id)!;
              const got = result.hit.includes(id);
              return (
                <li key={id} className={`rounded-lg p-3 ${got ? "bg-green-50" : "bg-amber-50"}`}>
                  <p className="font-semibold">
                    {got ? "✓ You got it: " : "✗ Missed: "}
                    {k.label}
                  </p>
                  {!got && (
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <p className="text-lg">{k.teach}</p>
                      <ReadAloudButton text={k.teach} label="Hear it" />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-slate-500">
            Checked by {result.grader === "ollama" ? "local AI (Ollama)" : "keyword matching"}
          </p>
        </div>
      )}

      {done ? (
        <div className="mt-5 rounded-xl bg-green-100 p-5 text-center">
          <p className="text-2xl font-bold text-green-800">🎉 You know {brand}!</p>
          <Link
            href={nextHref}
            className="mt-4 inline-block rounded-xl bg-teal-700 px-6 py-4 text-lg font-semibold text-white hover:bg-teal-800"
          >
            {nextLabel} →
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-5 flex gap-2" role="tablist">
            <button
              type="button"
              onClick={() => setMode("talk")}
              className={`flex-1 rounded-xl px-4 py-3 text-base font-semibold ${mode === "talk" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700"}`}
            >
              🎤 Talk or type
            </button>
            <button
              type="button"
              onClick={() => { stopListening(); setMode("tap"); }}
              className={`flex-1 rounded-xl px-4 py-3 text-base font-semibold ${mode === "tap" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700"}`}
            >
              👆 Tap to answer
            </button>
          </div>

          {mode === "talk" ? (
            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-lg font-medium">{question}</p>
                <ReadAloudButton text={question} label="Hear question" />
              </div>
              {voiceSupported ? (
                <button
                  type="button"
                  onClick={listening ? stopListening : startListening}
                  className={`mt-4 w-full rounded-2xl px-6 py-5 text-xl font-bold text-white ${listening ? "animate-pulse bg-red-600" : "bg-teal-700 hover:bg-teal-800"}`}
                >
                  {listening ? "⏹ Stop talking" : "🎤 Start talking"}
                </button>
              ) : (
                <p className="mt-3 rounded-lg bg-slate-100 p-3 text-sm text-slate-600">
                  Voice input isn&apos;t available in this browser (it works best in Chrome or Edge on
                  localhost). You can type your answer or use “Tap to answer”.
                </p>
              )}
              <label className="mt-4 block text-sm font-medium text-slate-600" htmlFor="answer">
                What you said (you can fix or type it here)
              </label>
              <textarea
                id="answer"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-lg"
                placeholder="Your answer will appear here…"
              />
              <button
                type="button"
                onClick={checkAnswer}
                disabled={busy}
                className="mt-3 w-full rounded-xl bg-slate-900 px-6 py-4 text-lg font-semibold text-white disabled:opacity-50"
              >
                {busy ? "Checking…" : "Check my answer"}
              </button>
            </div>
          ) : (
            <TapQuiz
              key={missing[0]?.id}
              patientCode={patientCode}
              medId={medId}
              points={missing}
              onCovered={(c) => setCovered(c)}
            />
          )}
          {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}
        </>
      )}
    </section>
  );
}

function TapQuiz(props: {
  patientCode: string;
  medId: string;
  points: PublicKeyPoint[];
  onCovered: (covered: string[]) => void;
}) {
  const point = props.points[0];
  const [wrong, setWrong] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  if (!point) return null;

  async function answer(choice: number) {
    setBusy(true);
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientCode: props.patientCode, medId: props.medId, pointId: point.id, choice }),
      });
      const data = await res.json();
      if (data.correct) {
        setWrong(null);
        props.onCovered(data.covered);
      } else {
        setWrong(choice);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xl font-semibold">{point.quiz.question}</p>
        <ReadAloudButton text={`${point.quiz.question} ${point.quiz.options.join(". ")}`} label="Hear it" />
      </div>
      <div className="mt-3 grid gap-3">
        {point.quiz.options.map((opt, i) => (
          <button
            key={i}
            type="button"
            disabled={busy}
            onClick={() => answer(i)}
            className={`rounded-xl border-2 px-4 py-4 text-left text-lg font-medium ${wrong === i ? "border-red-400 bg-red-50" : "border-slate-200 bg-white hover:border-teal-600"}`}
          >
            {opt}
          </button>
        ))}
      </div>
      {wrong !== null && (
        <div className="mt-3 rounded-lg bg-amber-50 p-3">
          <p className="font-semibold">Not quite. Here&apos;s the answer to remember:</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <p className="text-lg">{point.teach}</p>
            <ReadAloudButton text={point.teach} label="Hear it" />
          </div>
          <p className="mt-1 text-sm text-slate-600">Try the question again.</p>
        </div>
      )}
    </div>
  );
}
