import Link from "next/link";
import { Suspense } from "react";
import { getAvance } from "@/lib/avance";
import {
  type Estado,
  getEstado,
  getStats,
  HOURS_PER_SCT,
  LEVELS,
  MAX_WEEKLY_HOURS,
  type Ramo,
  RAMOS,
  sumSct,
  TOTAL_SCT,
} from "@/lib/malla";
import { getLol, type Lol } from "@/lib/lol";
import { Fondo } from "./escena/fondo";
import { Loader } from "./escena/loader";
import { Orbita } from "./escena/orbita";
import { Ritmos } from "./escena/ritmos";
import { Barras, Bloques, Senal } from "./escena/puntos";
import { format, Malla } from "./malla";

const plural = (n: number, word: string) => `${format(n, 1)} ${word}${n === 1 ? "" : "s"}`;

const h2Class = "text-5xl leading-none tracking-tighter lg:text-7xl";

export default function Home() {
  return (
    <>
      <Loader />
      <Suspense fallback={<div className="min-h-dvh" />}>
        <Portada />
      </Suspense>
    </>
  );
}

async function Portada() {
  const avance = await getAvance();
  const stats = getStats(avance, new Date());
  const [ideal, , chile] = stats.ritmos;
  const ritmos = stats.ritmoReal ? [stats.ritmoReal, ...stats.ritmos] : stats.ritmos;
  const listo = stats.pendingSct === 0;
  const cursando = avance.cursando.size;

  return (
    <>
      <Fondo percent={stats.percent} />
      <header className="fixed inset-x-0 top-0 z-20 flex justify-end gap-2 p-5 lg:p-8">
        <Link href="#malla" className="pill border-transparent bg-ink text-white">Malla</Link>
        <Link href="/admin" className="pill border-transparent bg-ink text-white">Soy Rorro</Link>
      </header>

      <main className="flex-1">
        <section className="flex min-h-dvh flex-col px-5 pt-24 lg:px-10 lg:pt-8">
          <p className="max-w-[22ch] text-4xl leading-[1.02] tracking-tighter lg:text-6xl">
            {listo ? "Terminaste la carrera." : `Llevas ${stats.done.length} de ${RAMOS.length} ramos.`}{" "}
            <span className="block text-white/70">
              {listo
                ? "Felicitaciones, ingeniero."
                : stats.ritmoReal
                  ? `A tu ritmo te quedan ${plural(stats.ritmoReal.left / 2, "año")}.`
                  : `Te quedan entre ${format(ideal.left / 2, 1)} y ${plural(chile.left / 2, "año")}.`}
            </span>
          </p>
          <div id="onda" aria-hidden className="my-3 min-h-40 flex-1" />
          <div className="flex flex-wrap items-end justify-between gap-5 pb-5">
            <p className="text-6xl leading-none tracking-tighter">
              {stats.percent}%
              <span className="text-2xl tracking-tight text-white/75"> de la carrera</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {!listo && (
                <Link href="#viene" className="pill flecha pill-accent">
                  <Flecha />
                  Qué me toca ahora
                </Link>
              )}
              <Link href="#malla" className="pill flecha">
                <Flecha />
                Ver la malla
              </Link>
            </div>
          </div>
          <div className="@container border-t border-white/30">
            <h1
              aria-label="Rorro"
              className="flex justify-between overflow-hidden pt-[1.5cqw] pb-[1cqw] text-[29.5cqw] leading-[0.74] font-bold tracking-normal"
            >
              {[..."RORRO"].map((letra, i) => (
                <span key={i} aria-hidden className="letra" style={{ "--i": i } as React.CSSProperties}>
                  <span>{letra}</span>
                </span>
              ))}
            </h1>
          </div>
        </section>

        <section className="grid gap-3 px-5 pt-3 pb-[30vh] lg:grid-cols-3 lg:grid-rows-2 lg:px-10">
          <div className="flex flex-col justify-between gap-10 rounded-3xl bg-ink/75 p-7 lg:row-span-2 lg:p-9">
            <Barras
              rows={16}
              values={LEVELS.map(
                ({ ramos }) => sumSct(ramos.filter((r) => avance.aprobados.has(r.id))) / sumSct(ramos),
              )}
            />
            <div>
              <h2 className="text-3xl leading-tight tracking-tight">
                {stats.doneSct} de {TOTAL_SCT} créditos.{" "}
                <span className="text-white/70">Cada columna es un nivel.</span>
              </h2>
              <p className="mt-4 max-w-[45ch] leading-relaxed text-white/75">
                Un crédito son {HOURS_PER_SCT} horas entre clases y estudio.
                {cursando > 0 && ` Ahora estás cursando ${plural(cursando, "ramo")}.`}
              </p>
            </div>
          </div>
          <Panel
            title={`${format(stats.doneSct * HOURS_PER_SCT)} horas adentro.`}
            text={`${format((stats.doneSct * HOURS_PER_SCT) / 24)} días seguidos sin dormir. Eso ya no te lo quita nadie.`}
          >
            <Bloques value={Math.round((stats.doneSct / TOTAL_SCT) * 24)} total={24} columns={6} />
          </Panel>
          <Panel
            title={`${format(stats.pendingSct * HOURS_PER_SCT)} horas por delante.`}
            text={`${format((stats.pendingSct * HOURS_PER_SCT) / MAX_WEEKLY_HOURS)} semanas a ${MAX_WEEKLY_HOURS} horas, el máximo que permite la UFRO.`}
          >
            <Bloques value={Math.round((stats.pendingSct / TOTAL_SCT) * 24)} total={24} columns={6} />
          </Panel>
          <Panel
            title={stats.licenciatura ? `${plural(stats.licenciatura, "ramo")} para ser licenciado.` : "Ya puedes ser licenciado."}
            text="Todo hasta el nivel 8, más el examen de inglés."
          >
            <Barras values={[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
              const { ramos } = LEVELS[n - 1];
              return ramos.filter((r) => avance.aprobados.has(r.id)).length / ramos.length;
            })} />
          </Panel>
          <Suspense fallback={<PanelLol lol={undefined} />}>
            <TarjetaLol />
          </Suspense>
        </section>

        <div id="claro" className="claro">
          {!listo && (
            <Orbita
              titulo={
                <h2 className="px-5 text-center text-6xl leading-[0.95] tracking-tighter lg:text-8xl">
                  {cursando ? "Lo que cursas." : "Lo que viene."}
                  <span className="block text-ink/65">{cursando ? "Y lo que viene." : "De a un ramo."}</span>
                </h2>
              }
            >
              {stats.next.map((r, i) => (
                <Tarjeta key={r.id} ramo={r} estado={getEstado(r.id, avance)} seed={i} />
              ))}
            </Orbita>
          )}

          <section id="malla" className="pt-28 pb-12">
            <h2 className={`${h2Class} px-5 lg:px-10`}>
              La malla completa. <span className="block text-ink/65">Toca un ramo para ver qué tal es.</span>
            </h2>
            <Malla avance={avance} />
          </section>

          {!listo && (
            <section className="px-5 py-24 lg:px-10 lg:py-40">
              <h2 className={h2Class}>
                Terminas el {ritmos[0].end}.
                <span className="block text-ink/65">
                  {stats.ritmoReal ? "Si sigues a tu ritmo." : "Si no te echas ninguno."}
                </span>
              </h2>
              <Ritmos ritmos={ritmos} />
              <p className="mt-10 max-w-[65ch] text-ink/75">
                Cada bloque es un semestre. Estimación por créditos pendientes. No considera prerrequisitos ni ramos que se
                dictan una vez al año.
              </p>
            </section>
          )}

          <footer className="flex flex-col gap-10 px-5 pt-24 pb-10 lg:px-10">
            <p className="text-6xl leading-[0.95] tracking-tighter lg:text-9xl">
              Created by{" "}
              <a
                href="https://yeji.cl"
                className="underline decoration-[0.05em] underline-offset-[0.12em] transition-colors hover:decoration-accent"
              >
                chrism3th
              </a>
            </p>
            <p className="max-w-[75ch] text-sm leading-relaxed text-ink/75">
              Créditos según la{" "}
              <a className="underline" href="https://icelectronica.ufro.cl/images/2026/01/07/malla-dec25-ingenieria-civil-electronica.jpg">
                malla de diciembre 2025
              </a>
              . Horas según el{" "}
              <a className="underline" href="https://telematica.ufro.cl/images/Descargas/reglamentos/Reglamento_de_Pregrado_2019.pdf">
                reglamento de pregrado 2019
              </a>
              . Promedio UFRO según la{" "}
              <a className="underline" href="https://calidad.ufro.cl/wp-content/uploads/2024/08/2018-electronica.pdf">
                acreditación 2018
              </a>{" "}
              y promedio de Chile según{" "}
              <a className="underline" href="https://redgol.cl/tendencias/las-carreras-universitarias-que-mas-cuesta-terminar-en-chile">
                datos SIES 2023
              </a>
              . Horas de LoL estimadas según el nivel por{" "}
              <a className="underline" href="https://lolvalue.com">
                LOLValue
              </a>
              . El filo y los comentarios de cada ramo son inventados.
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}

function Flecha() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 8h13M8.5 2.5 14 8l-5.5 5.5" />
    </svg>
  );
}

async function TarjetaLol() {
  return <PanelLol lol={await getLol()} />;
}

function PanelLol({ lol }: { lol: Lol | null | undefined }) {
  const creditos = Math.round((lol?.horas ?? 0) / HOURS_PER_SCT);
  const parte = creditos / TOTAL_SCT;
  return (
    <Panel
      title={lol ? `${format(lol.horas)} horas en el LoL.` : "Horas en el LoL."}
      text={
        lol
          ? `Daban para ${format(creditos)} créditos, el ${format(parte * 100)}% de la carrera. Nivel ${lol.nivel}.`
          : lol === null
            ? "No se pudieron contar ahora. Prueba más tarde."
            : "Contando…"
      }
    >
      <Bloques value={Math.round(parte * 24)} total={24} columns={6} />
    </Panel>
  );
}

function Panel({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[1.2fr_1fr] items-center gap-6 rounded-3xl bg-ink/75 p-7">
      <div>
        <h3 className="text-2xl leading-tight tracking-tight">{title}</h3>
        <p className="mt-3 text-white/75">{text}</p>
      </div>
      {children}
    </div>
  );
}

function Tarjeta({ ramo, estado, seed }: { ramo: Ramo; estado: Estado; seed: number }) {
  const activo = estado === "cursando";
  return (
    <button
      popoverTarget={ramo.id}
      className={`flex aspect-[4/3] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl p-6 text-left shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)] ${
        activo ? "bg-accent text-ink" : "bg-ink text-white"
      }`}
    >
      <span className="text-3xl leading-none tracking-tighter lg:text-4xl">{ramo.name}</span>
      <Senal filo={ramo.filo} seed={seed} />
      <span className="flex justify-between">
        <span>{activo ? "Cursando" : `Nivel ${ramo.level}`}</span>
        <span>{ramo.sct > 0 ? `${ramo.sct} SCT` : "Sin créditos"}</span>
      </span>
    </button>
  );
}
