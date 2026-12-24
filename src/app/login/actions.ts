"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { setTimeout } from "node:timers/promises";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSession, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/session";

function matches(value: FormDataEntryValue | null, expected?: string) {
  if (typeof value !== "string" || !expected) return false;
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(value), hash(expected));
}

export async function login(_previous: unknown, form: FormData) {
  const username = form.get("username");
  const validUser = matches(username, process.env.AUTH_USER);
  const validPassword = matches(form.get("password"), process.env.AUTH_PASSWORD);

  if (!validUser || !validPassword) {
    // shortcut: solo frena intentos en serie, poner rate limit si se expone a internet
    await setTimeout(500);
    return {
      error: "Usuario o contraseña incorrectos",
      username: typeof username === "string" ? username : "",
    };
  }

  (await cookies()).set(SESSION_COOKIE, await createSession(process.env.AUTH_USER!), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_SECONDS,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
