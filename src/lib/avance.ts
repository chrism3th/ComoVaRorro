import { connection } from "next/server";
import { db } from "@/lib/db";
import type { Avance, Estado } from "@/lib/malla";

export async function getAvance(): Promise<Avance> {
  await connection();
  const ids = (tabla: "aprobados" | "cursando") =>
    new Set(db.prepare(`SELECT ramo FROM ${tabla}`).all().map((r) => r.ramo as string));
  const ingreso = db.prepare("SELECT anio FROM ingreso").get();
  return {
    aprobados: ids("aprobados"),
    cursando: ids("cursando"),
    ingreso: ingreso ? (ingreso.anio as number) : null,
  };
}

export function setEstado(id: string, estado: Estado) {
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare("DELETE FROM aprobados WHERE ramo = ?").run(id);
    db.prepare("DELETE FROM cursando WHERE ramo = ?").run(id);
    if (estado === "aprobado") db.prepare("INSERT INTO aprobados VALUES (?)").run(id);
    if (estado === "cursando") db.prepare("INSERT INTO cursando VALUES (?)").run(id);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function setIngreso(anio: number | null) {
  if (anio === null) db.exec("DELETE FROM ingreso");
  else db.prepare("INSERT OR REPLACE INTO ingreso VALUES (1, ?)").run(anio);
}
