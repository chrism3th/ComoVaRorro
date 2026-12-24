"use client";

import { useActionState } from "react";
import { guardarIngreso } from "./actions";

export function IngresoForm({ ingreso }: { ingreso: number | null }) {
  const [message, action, pending] = useActionState(guardarIngreso, null);
  return (
    <form action={action} className="mb-6 flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-2">
        ¿En qué año entraste?
        <input
          key={ingreso}
          name="anio"
          type="number"
          min={2000}
          max={2100}
          defaultValue={ingreso ?? ""}
          placeholder="Ej: 2022"
          className="campo w-40"
        />
      </label>
      <button disabled={pending} className="pill h-12">
        {pending ? "Guardando…" : "Guardar año"}
      </button>
      <p role="status" className="py-3 text-white/75">{!pending && message}</p>
    </form>
  );
}
