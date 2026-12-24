"use client";

import { useRef } from "react";

const ESPERA = 300;

/** Un toque abre la ficha y dos seguidos marcan. Vale igual para mouse, dedo y Enter. */
export function BotonMarcar({
  ficha,
  onDoble,
  className,
  children,
}: {
  ficha: string;
  onDoble: () => void;
  className: string;
  children: React.ReactNode;
}) {
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);

  function onClick() {
    if (espera.current) {
      clearTimeout(espera.current);
      espera.current = undefined;
      return onDoble();
    }
    // La ficha espera, porque si se abre de inmediato tapa el segundo clic.
    espera.current = setTimeout(() => {
      espera.current = undefined;
      document.getElementById(ficha)?.togglePopover(true);
    }, ESPERA);
  }

  return (
    <button
      onClick={onClick}
      // Mantener Enter apretado no cuenta como doble toque.
      onKeyDown={(e) => e.repeat && e.preventDefault()}
      aria-haspopup="dialog"
      className={`${className} touch-manipulation select-none`}
    >
      {children}
    </button>
  );
}
