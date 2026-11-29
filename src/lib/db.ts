// ---------------------------------------------------------------------------
// The database: one SQLite file at data/teachback.db.
// It is created and filled with fake patients the first time the app runs.
// To start fresh, stop the app and run:  npm run reset-db
// ---------------------------------------------------------------------------
import "server-only";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { SEED_PATIENTS } from "./seed";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "teachback.db");

function open(): Database.Database {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const db = new Database(DB_FILE);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS patients (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      code       TEXT NOT NULL UNIQUE,
      name       TEXT NOT NULL,
      age        INTEGER NOT NULL,
      transplant TEXT NOT NULL,
      room       TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS patient_meds (
      patient_id   INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
      med_id       TEXT NOT NULL,
      instructions TEXT NOT NULL,
      sort_order   INTEGER NOT NULL,
      PRIMARY KEY (patient_id, med_id)
    );

    -- Every teach-back try is saved here. This is the "proof" record.
    CREATE TABLE IF NOT EXISTS attempts (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id     INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
      med_id         TEXT NOT NULL,
      method         TEXT NOT NULL,          -- 'voice' | 'typed' | 'tap'
      transcript     TEXT NOT NULL,          -- what the patient said / typed / tapped
      points_checked TEXT NOT NULL,          -- JSON list of key point ids checked this time
      points_hit     TEXT NOT NULL,          -- JSON list of key point ids the patient got
      grader         TEXT NOT NULL,          -- 'ollama' | 'keywords' | 'quiz'
      feedback       TEXT NOT NULL DEFAULT '',
      created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
  `);

  const count = db.prepare("SELECT COUNT(*) AS n FROM patients").get() as { n: number };
  if (count.n === 0) seed(db);
  return db;
}

function seed(db: Database.Database) {
  const insertPatient = db.prepare(
    "INSERT INTO patients (code, name, age, transplant, room) VALUES (?, ?, ?, ?, ?)",
  );
  const insertMed = db.prepare(
    "INSERT INTO patient_meds (patient_id, med_id, instructions, sort_order) VALUES (?, ?, ?, ?)",
  );
  db.transaction(() => {
    for (const p of SEED_PATIENTS) {
      const { lastInsertRowid } = insertPatient.run(p.code, p.name, p.age, p.transplant, p.room);
      p.meds.forEach((m, i) => insertMed.run(lastInsertRowid, m.medId, m.instructions, i));
    }
  })();
}

// Keep one connection while `npm run dev` reloads code.
const globalForDb = globalThis as unknown as { teachbackDb?: Database.Database };
export const db = globalForDb.teachbackDb ?? open();
globalForDb.teachbackDb = db;
