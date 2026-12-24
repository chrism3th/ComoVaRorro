"use client";

import { useOptimistic, useTransition } from "react";
import {
  type Avance,
  type Estado,
  RAMOS,
  sumSct,
  TOTAL_SCT,
} from "@/lib/malla";
import { Malla } from "../malla";
import { marcarRamo } from "./actions";

export function MarcarMalla({ avance }: { avance: Avance }) {
  const [pending, startTransition] = useTransition();
  const [actual, marcar] = useOptimistic(
    avance,
    (prev, [id, estado]: [string, Estado]): Avance => {
      const aprobados = new Set(prev.aprobados);
      const cursando = new Set(prev.cursando);
      aprobados.delete(id);
      cursando.delete(id);
      if (estado === "aprobado") aprobados.add(id);
      if (estado === "cursando") cursando.add(id);
      return { ...prev, aprobados, cursando };
    },
  );

  function onMarcar(id: string, estado: Estado) {
    startTransition(async () => {
      marcar([id, estado]);
      await marcarRamo(id, estado);
    });
  }

  return (
    <section className="claro -mx-5 mt-10 -mb-5 pt-14 pb-12 lg:-mx-10 lg:-mb-10">
      <h2 className="px-5 text-5xl leading-none tracking-tighter lg:px-10 lg:text-7xl">
        Doble clic para marcar.{" "}
        <span className="block text-ink/65">De pendiente a cursando, a aprobado y de vuelta.</span>
      </h2>
      <p role="status" className="sticky top-0 z-10 mt-6 bg-paper px-5 py-4 lg:px-10">
        {sumSct(RAMOS.filter((r) => actual.aprobados.has(r.id)))} de {TOTAL_SCT} créditos,{" "}
        {actual.cursando.size} en curso.{" "}
        <span className="text-ink/75">{pending ? "Guardando…" : "Todo guardado."}</span>
      </p>
      <Malla avance={actual} onMarcar={onMarcar} />
    </section>
  );
}
