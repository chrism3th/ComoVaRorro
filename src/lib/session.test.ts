// @vitest-environment node
import { SignJWT, UnsecuredJWT } from "jose";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createSession, isValidSession } from "@/lib/session";

beforeEach(() => {
  vi.stubEnv("AUTH_USER", "ana");
  vi.stubEnv("AUTH_SECRET", "a".repeat(32));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test("acepta una sesión propia", async () => {
  expect(await isValidSession(await createSession("ana"))).toBe(true);
});

test("rechaza tokens ausentes, ajenos, sin firma o sin expiración", async () => {
  const token = await createSession("ana");
  const sinExp = await new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("ana")
    .sign(new TextEncoder().encode("a".repeat(32)));
  const sinFirma = new UnsecuredJWT()
    .setSubject("ana")
    .setExpirationTime("1h")
    .encode();
  for (const malo of [undefined, "basura", sinExp, sinFirma, await createSession("otro")])
    expect(await isValidSession(malo)).toBe(false);
  vi.stubEnv("AUTH_SECRET", "b".repeat(32));
  expect(await isValidSession(token)).toBe(false);
});

test("la sesión expira", async () => {
  const token = await createSession("ana");
  vi.useFakeTimers({ now: Date.now() + 31 * 24 * 60 * 60 * 1000 });
  expect(await isValidSession(token)).toBe(false);
});

test("falla si falta el secreto", async () => {
  vi.stubEnv("AUTH_SECRET", "");
  await expect(isValidSession("x")).rejects.toThrow("AUTH_SECRET");
});
