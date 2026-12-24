"use client";

import { useEffect, useRef } from "react";
import { sinMovimiento } from "./scroll";

type Ritmo = { name: string; detail: string; left: number; end: string };

const CELDA = 5;
const FILAS = 9;
const DURACION = 1900;

const anios = (semestres: number) => {
  const n = semestres / 2;
  return `${n.toLocaleString("es-CL", { maximumFractionDigits: 1 })} año${n === 1 ? "" : "s"}`;
};
const azar = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

/** Cada bloque es un semestre. `t` (0 a 1) es la carga; `reloj` mueve el pulso; `mouse` es la x del puntero. */
function dibujar(
  canvas: HTMLCanvasElement,
  { left, max, color }: { left: number; max: number; color: string },
  t: number,
  reloj: number,
  mouse: number,
) {
  const dpr = Math.min(devicePixelRatio, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const semestre = w / max;
  const fin = left * semestre;
  const cabeza = fin * t;
  const arriba = (h - (FILAS - 1) * CELDA) / 2;
  const pista = new Path2D();
  const barra = new Path2D();
  const chispa = new Path2D();

  for (let c = 0; c * CELDA < w; c++) {
    const x = c * CELDA + CELDA / 2;
    // Un respiro entre semestres, si caben.
    if (semestre > 15 && x % semestre < CELDA && x > CELDA) continue;
    const atras = cabeza - x;
    const cerca = t < 1 ? Math.max(0, 1 - Math.abs(atras) / 110) : 0;
    for (let f = 0; f < FILAS; f++) {
      const ruido = azar(c, f + Math.floor(reloj / 70));
      const y = arriba + f * CELDA;
      const encendido = x < fin && (atras > 0 ? ruido > cerca * 0.6 : ruido < cerca * 0.5);
      if (!encendido) {
        pista.moveTo(x + 0.6, y);
        pista.arc(x, y, 0.6, 0, 6.2832);
        continue;
      }
      const pulso = 0.35 * Math.sin(x * 0.022 - reloj * 0.0028 + f * 0.25);
      const dedo = Math.max(0, 1 - Math.hypot(x - mouse, (f - FILAS / 2) * CELDA) / 70);
      const radio = 1.65 + pulso + cerca * 0.7 + dedo * 0.9;
      const salto = (ruido - 0.5) * cerca * 26;
      const path = cerca > 0.35 ? chispa : barra;
      path.moveTo(x + radio, y + salto);
      path.arc(x, y + salto, radio, 0, 6.2832);
    }
  }
  ctx.fillStyle = "rgb(17 17 17 / 0.35)";
  ctx.fill(pista);
  ctx.fillStyle = color;
  ctx.fill(barra);
  ctx.fillStyle = "#fe4701";
  ctx.fill(chispa);
}

export function Ritmos({ ritmos }: { ritmos: Ritmo[] }) {
  const max = Math.max(...ritmos.map((r) => r.left));
  return (
    <ul className="mt-14 flex flex-col gap-8">
      {ritmos.map((r, i) => (
        <Barra key={r.name} ritmo={r} max={max} orden={i} />
      ))}
    </ul>
  );
}

function Barra({ ritmo, max, orden }: { ritmo: Ritmo; max: number; orden: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const contador = useRef<HTMLSpanElement>(null);
  const { left } = ritmo;

  useEffect(() => {
    const canvas = ref.current!;
    const numero = contador.current!;
    const barra = { left, max, color: orden === 0 ? "#fe4701" : "#111" };
    const quieto = sinMovimiento();
    let frame = 0;
    let inicio = 0;
    let mouse = -999;

    const pintar = (now: number) => {
      const lineal = Math.min(1, Math.max(0, (now - inicio - orden * 180) / DURACION));
      const t = 1 - (1 - lineal) ** 4;
      dibujar(canvas, barra, lineal === 1 ? 1 : t, now, mouse);
      numero.textContent = anios(lineal === 1 ? left : Math.round(left * t));
      frame = requestAnimationFrame(pintar);
    };
    const fijo = () => dibujar(canvas, barra, 1, 0, -999);
    const mover = (e: PointerEvent) => {
      mouse = e.clientX - canvas.getBoundingClientRect().left;
    };
    const salir = () => {
      mouse = -999;
    };

    if (quieto) {
      fijo();
      addEventListener("resize", fijo);
      return () => removeEventListener("resize", fijo);
    }
    // Carga la primera vez que se ve y solo gasta cuadros mientras está en pantalla.
    const observer = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        if (!entry.isIntersecting) return;
        inicio ||= performance.now();
        frame = requestAnimationFrame(pintar);
      },
      { threshold: 0.6 },
    );
    observer.observe(canvas);
    canvas.addEventListener("pointermove", mover);
    canvas.addEventListener("pointerleave", salir);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove", mover);
      canvas.removeEventListener("pointerleave", salir);
    };
  }, [left, max, orden]);

  return (
    <li>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 text-lg">
        <span>
          {ritmo.name} <span className="text-ink/70">({ritmo.detail})</span>
        </span>
        <span>
          <span className="sr-only">{anios(left)}</span>
          <span ref={contador} aria-hidden className="text-3xl tracking-tight tabular-nums">
            {anios(left)}
          </span>
          , {ritmo.end}
        </span>
      </div>
      <canvas ref={ref} aria-hidden className="mt-1 h-[4.5rem] w-full" />
    </li>
  );
}
