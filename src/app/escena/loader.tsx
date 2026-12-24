"use client";

import { useEffect, useRef, useState } from "react";

const COLUMNAS = 48;
// Tamaño de los puntos en el borde de la cortina: de sueltos a tapar todo.
const BORDE = [1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 10, 11.5, 13, 14.5];
const MINIMO = 1300;
const MAXIMO = 6000;
const ORDENAR = 750;
const ABRIR = 1150;

type Fase = "buscando" | "encontrada" | "abriendo" | "fin";

// Solo en la primera carga: al volver desde /admin no se repite.
let yaCargo = false;

/** El fondo avisa que ya dibujó su primer cuadro, o que no hay WebGL. */
export function avisarFondoListo() {
  document.documentElement.dataset.fondo = "listo";
  dispatchEvent(new Event("fondo-listo"));
}

const fondoListo = () =>
  new Promise<void>((resolve) => {
    if (document.documentElement.dataset.fondo) resolve();
    else addEventListener("fondo-listo", () => resolve(), { once: true });
  });
const esperar = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function Loader() {
  const [fase, setFase] = useState<Fase>(yaCargo ? "fin" : "buscando");
  const onda = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (yaCargo) return;
    let activo = true;
    (async () => {
      // El mínimo se cuenta desde que se pidió la página, no desde que llegó el JavaScript.
      await Promise.race([
        Promise.all([fondoListo(), document.fonts.ready, esperar(MINIMO - performance.now())]),
        esperar(MAXIMO),
      ]);
      if (!activo) return;
      // Cada columna parte desde donde la pilló el ruido: se ordena sin saltar.
      for (const [i, columna] of [...(onda.current?.children ?? [])].entries())
        columna.animate(
          { transform: [getComputedStyle(columna).transform, "none"] },
          { duration: 350 + i * 8, easing: "cubic-bezier(0.33, 1, 0.68, 1)", fill: "forwards" },
        );
      for (const [siguiente, ms] of [["encontrada", ORDENAR], ["abriendo", ABRIR]] as const) {
        if (!activo) return;
        setFase(siguiente);
        await esperar(ms);
      }
      if (!activo) return;
      yaCargo = true;
      setFase("fin");
    })();
    return () => {
      activo = false;
    };
  }, []);

  if (fase === "fin") return null;
  return (
    <div className="loader" data-fase={fase}>
      <div aria-hidden className="loader-cortina">
        <div className="loader-borde">
          {BORDE.map((r) => (
            <span key={r} style={{ "--r": `${r}px` } as React.CSSProperties} />
          ))}
        </div>
      </div>
      <div className="loader-centro">
        <div ref={onda} aria-hidden className="loader-onda">
          {Array.from({ length: COLUMNAS }, (_, i) => (
            <span
              key={i}
              style={{ "--i": i, "--azar": ((i * 37) % 23) / 11 - 1 } as React.CSSProperties}
            >
              <svg viewBox="0 0 10 60" fill="currentColor">
                {[1, 2.2, 3.6, 4.4, 3.6, 2.2, 1].map((r, j) => (
                  <circle key={j} cx="5" cy={5 + j * 8.3} r={r} />
                ))}
              </svg>
            </span>
          ))}
        </div>
        <p role="status" className="mt-10 text-2xl tracking-tight">
          Loading
        </p>
      </div>
    </div>
  );
}
