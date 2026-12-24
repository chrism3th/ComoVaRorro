import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/login/actions";
import { getAvance } from "@/lib/avance";
import { IngresoForm } from "./ingreso-form";
import { MarcarMalla } from "./marcar-malla";

export const metadata: Metadata = { title: "Marcar ramos | ComoVaRorro" };

export default function AdminPage() {
  return (
    <main className="puntos w-full flex-1 p-5 lg:p-10">
      <header className="mb-10 flex flex-wrap items-start justify-between gap-6">
        <h1 className="text-5xl leading-none tracking-tighter">¿Cómo vas, Rorro?</h1>
        <div className="flex gap-2">
          <Link href="/" className="pill">Ver página</Link>
          <form action={logout}>
            <button className="pill">Cerrar sesión</button>
          </form>
        </div>
      </header>
      <Suspense fallback={<p>Cargando ramos…</p>}>
        <Contenido />
      </Suspense>
    </main>
  );
}

async function Contenido() {
  const avance = await getAvance();
  return (
    <>
      <IngresoForm ingreso={avance.ingreso} />
      <MarcarMalla avance={avance} />
    </>
  );
}
