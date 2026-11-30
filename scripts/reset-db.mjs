// Deletes the local database so the app re-creates it with fresh fake patients.
// Usage: stop the app (Ctrl+C), then run `npm run reset-db`, then `npm run dev`.
import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "data");
for (const f of ["teachback.db", "teachback.db-wal", "teachback.db-shm"]) {
  fs.rmSync(path.join(dir, f), { force: true });
}
console.log("Database deleted. It will be re-created with fake patients next time you run `npm run dev`.");
