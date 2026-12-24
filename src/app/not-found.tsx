import Link from "next/link";

export default function NotFound() {
  return (
    <main className="puntos flex flex-1 flex-col items-start justify-end gap-6 p-5 lg:p-10">
      <h1 className="text-6xl leading-none tracking-tighter lg:text-8xl">
        Esta página <span className="text-white/60">no está en la malla.</span>
      </h1>
      <Link href="/" className="pill">Volver al inicio</Link>
    </main>
  );
}
