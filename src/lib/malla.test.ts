// @vitest-environment node
import { expect, test } from "vitest";
import { type Avance, getStats, LEVELS, RAMOS, sumSct, TOTAL_SCT } from "@/lib/malla";

const marzo = new Date(2027, 2, 15);
const todos = new Set(RAMOS.map((r) => r.id));
const avance = (aprobados: Set<string>, extra: Partial<Avance> = {}): Avance => ({
  aprobados,
  cursando: new Set(),
  ingreso: null,
  ...extra,
});

test("la malla calza con la oficial", () => {
  expect(TOTAL_SCT).toBe(330);
  expect(todos.size).toBe(RAMOS.length);
  expect(
    LEVELS.map(({ ramos }) => sumSct(ramos.filter((r) => !r.extra))),
  ).toEqual([24, 26, 26, 29, 30, 28, 26, 30, 27, 26, 29]);
});

test("sin ramos aprobados queda la carrera completa", () => {
  const stats = getStats(avance(new Set()), marzo);
  expect(stats.percent).toBe(0);
  expect(stats.ritmos.map((r) => r.left)).toEqual([11, 13, 17]);
  expect(stats.ritmos[0].end).toBe("1° semestre de 2032");
});

test("con todo aprobado no queda nada", () => {
  const stats = getStats(avance(todos), marzo);
  expect(stats).toMatchObject({ percent: 100, pendingSct: 0, licenciatura: 0 });
  expect(stats.ritmos.every((r) => r.left === 0)).toBe(true);
});

test("un ramo pendiente nunca muestra 100%", () => {
  const casi = new Set(todos);
  casi.delete("vinculacion");
  expect(getStats(avance(casi), marzo).percent).toBe(99);
});

test("la fecha de término depende del semestre actual", () => {
  const casi = new Set(todos);
  casi.delete("titulacion");
  const end = (month: number) =>
    getStats(avance(casi), new Date(2026, month, 15)).ritmos[0].end;
  expect(end(2)).toBe("1° semestre de 2026");
  expect(end(8)).toBe("2° semestre de 2026");
  expect(end(11)).toBe("1° semestre de 2027");
});

test("el ritmo real usa el año de ingreso", () => {
  const nivel1y2 = new Set(RAMOS.filter((r) => r.level <= 2).map((r) => r.id));
  // 50 SCT entre marzo 2025 y marzo 2027: 4 semestres a 12,5.
  const { ritmoReal } = getStats(avance(nivel1y2, { ingreso: 2025 }), marzo);
  expect(ritmoReal).toMatchObject({ left: 23, end: "1° semestre de 2038" });
  expect(getStats(avance(nivel1y2), marzo).ritmoReal).toBeNull();
  expect(getStats(avance(nivel1y2, { ingreso: 2027 }), marzo).ritmoReal).toBeNull();
  expect(getStats(avance(new Set(), { ingreso: 2025 }), marzo).ritmoReal).toBeNull();
});

test("lo que cursa va primero en lo que viene", () => {
  const { next } = getStats(avance(new Set(), { cursando: new Set(["etica"]) }), marzo);
  expect(next.map((r) => r.id).slice(0, 2)).toEqual(["etica", "ingenieria-sociedad"]);
  expect(next).toHaveLength(8);
});
