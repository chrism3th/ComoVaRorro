"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { setEstado, setIngreso } from "@/lib/avance";
import { type Estado, RAMOS } from "@/lib/malla";
import { isValidSession, SESSION_COOKIE } from "@/lib/session";

// El proxy no cubre las Server Actions: se pueden invocar desde páginas públicas.
async function requireSession() {
  if (!(await isValidSession((await cookies()).get(SESSION_COOKIE)?.value)))
    redirect("/login");
}

export async function marcarRamo(id: string, estado: Estado) {
  await requireSession();
  if (
    !RAMOS.some((r) => r.id === id) ||
    !["pendiente", "cursando", "aprobado"].includes(estado)
  )
    throw new Error("Ramo inválido");
  setEstado(id, estado);
  refresh();
}

export async function guardarIngreso(_previous: unknown, form: FormData) {
  await requireSession();
  const value = form.get("anio");
  const anio = value === "" ? null : Number(value);
  if (
    anio !== null &&
    (!Number.isInteger(anio) || anio < 2000 || anio > new Date().getFullYear())
  )
    return "Escribe un año entre 2000 y este año.";
  setIngreso(anio);
  refresh();
  return anio === null ? "Año borrado." : "Año guardado.";
}
