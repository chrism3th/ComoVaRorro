// @vitest-environment node
import { beforeEach, expect, test, vi } from "vitest";
import { createSession } from "@/lib/session";

const mocks = vi.hoisted(() => {
  process.env.DATABASE_PATH = ":memory:";
  return { token: undefined as string | undefined };
});
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: mocks.token }) }),
}));
vi.mock("next/cache", () => ({ refresh: () => {} }));
vi.mock("next/server", () => ({ connection: async () => {} }));

import { guardarIngreso, marcarRamo } from "@/app/admin/actions";
import { getAvance } from "@/lib/avance";
import type { Estado } from "@/lib/malla";

const anio = (value: string) => {
  const form = new FormData();
  form.set("anio", value);
  return form;
};

beforeEach(() => {
  vi.stubEnv("AUTH_USER", "rorro");
  vi.stubEnv("AUTH_SECRET", "a".repeat(32));
});

test("sin sesión no modifica nada", async () => {
  mocks.token = "falso";
  await expect(marcarRamo("algebra", "aprobado")).rejects.toThrow("NEXT_REDIRECT");
  await expect(guardarIngreso(null, anio("2022"))).rejects.toThrow("NEXT_REDIRECT");
  expect(await getAvance()).toEqual({
    aprobados: new Set(),
    cursando: new Set(),
    ingreso: null,
  });
});

test("un ramo tiene un solo estado", async () => {
  mocks.token = await createSession("rorro");
  await marcarRamo("algebra", "cursando");
  expect((await getAvance()).cursando).toEqual(new Set(["algebra"]));
  await marcarRamo("algebra", "aprobado");
  await marcarRamo("algebra", "aprobado");
  expect(await getAvance()).toMatchObject({
    aprobados: new Set(["algebra"]),
    cursando: new Set(),
  });
  await marcarRamo("algebra", "pendiente");
  expect((await getAvance()).aprobados.size).toBe(0);
});

test("rechaza ramos y estados que no existen", async () => {
  mocks.token = await createSession("rorro");
  await expect(marcarRamo("hackeo", "aprobado")).rejects.toThrow("inválido");
  await expect(marcarRamo("algebra", "x" as Estado)).rejects.toThrow("inválido");
});

test("guarda, valida y borra el año de ingreso", async () => {
  mocks.token = await createSession("rorro");
  expect(await guardarIngreso(null, anio("2022"))).toContain("guardado");
  expect(await guardarIngreso(null, anio("1800"))).toContain("entre 2000");
  expect((await getAvance()).ingreso).toBe(2022);
  await guardarIngreso(null, anio(""));
  expect((await getAvance()).ingreso).toBeNull();
});
