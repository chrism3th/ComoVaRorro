import { cacheLife } from "next/cache";

const CUENTA = { gameName: "rorrostaph", tagLine: "666", region: "la2" };

export type Lol = { horas: number; nivel: number };

/** Lo que no calza con lo esperado se descarta: la API es ajena y no está documentada. */
export function leerLol(data: unknown): Lol | null {
  const r = (data as { response?: Record<string, unknown> } | null)?.response;
  const { totalTimeSpent: minutos, level: nivel } = r ?? {};
  if (typeof minutos !== "number" || !(minutos > 0) || typeof nivel !== "number") return null;
  return { horas: Math.round(minutos / 60), nivel };
}

export async function getLol(): Promise<Lol | null> {
  "use cache";
  let lol: Lol | null = null;
  try {
    const res = await fetch("https://api.lolvalue.com/fetch", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(CUENTA),
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) lol = leerLol(await res.json());
  } catch {
    // Sin la API la tarjeta lo dice y el resto de la página sigue igual.
  }
  // Una falla se reintenta pronto; un dato bueno dura una hora.
  if (lol) cacheLife("hours");
  else cacheLife("minutes");
  return lol;
}
