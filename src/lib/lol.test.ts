// @vitest-environment node
import { expect, test, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: () => {} }));

import { getLol, leerLol } from "@/lib/lol";

const response = { level: 686, totalTimeSpent: 243484 };

test("pasa los minutos a horas", () => {
  expect(leerLol({ response })).toEqual({ horas: 4058, nivel: 686 });
});

test("si la API falla o cambia no hay dato, pero tampoco error", async () => {
  for (const malo of [null, {}, { error: true }, { response: { ...response, totalTimeSpent: "x" } }])
    expect(leerLol(malo)).toBeNull();
  vi.stubGlobal("fetch", () => Promise.reject(new Error("caída")));
  expect(await getLol()).toBeNull();
  vi.unstubAllGlobals();
});
