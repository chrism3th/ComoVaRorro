import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

const path = process.env.DATABASE_PATH ?? "data/app.db";
mkdirSync(dirname(path), { recursive: true });

export const db = new DatabaseSync(path, { timeout: 5000 });
db.exec(`
  CREATE TABLE IF NOT EXISTS aprobados (ramo TEXT PRIMARY KEY) STRICT;
  CREATE TABLE IF NOT EXISTS cursando (ramo TEXT PRIMARY KEY) STRICT;
  CREATE TABLE IF NOT EXISTS ingreso (id INTEGER PRIMARY KEY CHECK (id = 1), anio INTEGER NOT NULL) STRICT;
`);
