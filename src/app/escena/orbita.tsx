"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { onAvance } from "./scroll";

/** Tarjetas en un cilindro 3D que gira con el scroll. Con movimiento reducido es una lista. */
export function Orbita({ titulo, children }: { titulo: ReactNode; children: ReactNode[] }) {
  const section = useRef<HTMLElement>(null);
  const anillo = useRef<HTMLUListElement>(null);
  const total = children.length;
  // Dos puestos vacíos: el título se lee antes de que llegue la primera tarjeta.
  const puestos = Math.max(total + 2, 6);

  useEffect(
    () =>
      onAvance(section.current!, (p) =>
        anillo.current!.style.setProperty("--giro", `${(1.5 - p * (total + 0.5)) * (360 / puestos)}deg`),
      ),
    [total, puestos],
  );

  function onFocus(i: number, target: Element) {
    // Al navegar con teclado, gira hasta la tarjeta enfocada.
    if (!target.matches(":focus-visible")) return;
    const { top, height } = section.current!.getBoundingClientRect();
    scrollTo({ top: scrollY + top + ((i + 1.5) / (total + 0.5)) * (height - innerHeight) });
  }

  return (
    <section
      ref={section}
      id="viene"
      className="orbita"
      style={{ "--total": puestos, "--alto": `${100 + total * 40}vh` } as React.CSSProperties}
    >
      <div className="orbita-marco">
        {titulo}
        <ul ref={anillo} className="orbita-anillo">
          {children.map((child, i) => (
            <li
              key={i}
              style={{ "--i": i } as React.CSSProperties}
              onFocus={(e) => onFocus(i, e.target)}
            >
              {child}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
