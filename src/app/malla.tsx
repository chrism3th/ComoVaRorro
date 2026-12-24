import {
  type Avance,
  type Estado,
  getEstado,
  HOURS_PER_SCT,
  LEVELS,
  type Ramo,
  SIGUIENTE,
  sumSct,
} from "@/lib/malla";
import { BotonMarcar } from "./admin/boton-marcar";
import { Senal } from "./escena/puntos";

export const format = (n: number, digits = 0) =>
  n.toLocaleString("es-CL", { maximumFractionDigits: digits, useGrouping: "always" });

const ESTADOS: Record<Estado, string> = {
  pendiente: "Pendiente",
  cursando: "Cursando",
  aprobado: "Aprobado",
};

const ANIOS = ["Primer", "Segundo", "Tercer", "Cuarto", "Quinto", "Sexto"];
// La columna 9 es la barra de licenciatura, igual que en la malla oficial.
const columna = (level: number) => (level <= 8 ? level : level + 1);

type Marcar = (id: string, estado: Estado) => void;

/** La misma malla para la portada y para /admin, que además pasa `onMarcar`. */
export function Malla({ avance, onMarcar }: { avance: Avance; onMarcar?: Marcar }) {
  return (
    <>
      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 px-5 lg:px-10">
        {(["aprobado", "cursando", "pendiente"] as const).map((estado) => (
          <li key={estado} className="flex items-center gap-2">
            <span aria-hidden className={`size-4 rounded-sm ${colores[estado]}`} />
            {ESTADOS[estado]}
          </li>
        ))}
      </ul>
      <div
        role="region"
        aria-label="Malla por nivel"
        tabIndex={0}
        className="relative mt-8 overflow-x-auto px-5 pb-4 lg:px-10"
      >
        <div className="malla">
          {ANIOS.map((anio, i) => (
            <p
              key={anio}
              className="border-b border-ink/40 pb-2 text-center"
              style={{ gridRow: 1, gridColumn: i === 5 ? "12" : `${columna(i * 2 + 1)} / span 2` }}
            >
              {anio} año
            </p>
          ))}
          <p className="malla-vertical rounded-lg bg-ink/15" style={{ gridColumn: 9, gridRow: "3 / span 6" }}>
            Licenciado en Ciencias de la Ingeniería
          </p>
          <p
            className="malla-vertical -m-2 items-start rounded-xl border border-ink/40 pl-4"
            style={{ gridColumn: "1 / -1", gridRow: "10 / span 3" }}
          >
            Extracurriculares
          </p>
          <ol className="contents">
            {LEVELS.map(({ level, ramos }) => {
              const base = ramos.filter((r) => !r.extra).length;
              return (
                <li key={level} className="contents">
                  <h3 className="pb-1 text-center leading-tight" style={{ gridColumn: columna(level), gridRow: 2 }}>
                    Nivel {level}
                    <span className="block text-ink/75">
                      {sumSct(ramos.filter((r) => avance.aprobados.has(r.id)))} de {sumSct(ramos)} SCT
                    </span>
                  </h3>
                  <ul className="contents">
                    {ramos.map((r, i) => (
                      <RamoBloque
                        key={r.id}
                        ramo={r}
                        estado={getEstado(r.id, avance)}
                        onMarcar={onMarcar}
                        style={{
                          gridColumn: columna(level),
                          gridRow: r.extra ? 10 + i - base : level === 11 ? "3 / span 6" : 3 + i,
                        }}
                      />
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </>
  );
}

const colores: Record<Estado, string> = {
  pendiente: "bg-white text-ink inset-ring inset-ring-ink/30",
  cursando: "bg-accent text-ink",
  aprobado: "bg-ink text-white",
};

function RamoBloque({
  ramo,
  estado,
  style,
  onMarcar,
}: {
  ramo: Ramo;
  estado: Estado;
  style: React.CSSProperties;
  onMarcar?: Marcar;
}) {
  const marcar = onMarcar && (() => onMarcar(ramo.id, SIGUIENTE[estado]));
  const className = `flex h-full min-h-24 w-full cursor-pointer flex-col overflow-hidden rounded-lg text-center transition duration-300 hover:-translate-y-1 ${colores[estado]}`;
  const bloque = (
    <>
      <span className="flex w-full flex-1 items-center justify-center px-1 py-1.5 leading-[1.15]">
        {ramo.name}
      </span>
      <span className="flex w-full items-center justify-center gap-1.5 border-t border-current/25 py-1">
        {ramo.sct > 0 ? `SCT: ${ramo.sct}` : "Sin SCT"}
        {estado === "aprobado" && (
          <svg aria-hidden viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m1.5 6.5 3 3 6-7" />
          </svg>
        )}
        <span className="sr-only">, {ESTADOS[estado]}</span>
      </span>
    </>
  );
  return (
    <li style={style} className="relative">
      {marcar ? (
        <BotonMarcar ficha={ramo.id} onDoble={marcar} className={className}>
          {bloque}
        </BotonMarcar>
      ) : (
        <button popoverTarget={ramo.id} className={className}>
          {bloque}
        </button>
      )}
      <div
        id={ramo.id}
        popover="auto"
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl bg-ink p-7 text-left text-base text-white backdrop:bg-black/50"
      >
        <h4 className="text-3xl leading-none tracking-tighter">{ramo.name}</h4>
        <p className="mt-4 text-lg leading-snug text-white/80">{ramo.nota}</p>
        <div className="my-6">
          <Senal filo={ramo.filo} seed={ramo.level} />
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          <dt className="text-white/70">Estado</dt>
          <dd className={estado === "cursando" ? "text-accent" : ""}>{ESTADOS[estado]}</dd>
          <dt className="text-white/70">Carga</dt>
          <dd>
            {ramo.sct > 0
              ? `${ramo.sct} SCT, ${format(ramo.sct * HOURS_PER_SCT)} horas`
              : "No suma créditos"}
          </dd>
          <dt className="text-white/70">Filo (al ojo)</dt>
          <dd>{ramo.filo} de 5</dd>
        </dl>
        <div className="mt-7 flex flex-wrap gap-2">
          {marcar && (
            <button onClick={marcar} className="pill">
              Pasar a {ESTADOS[SIGUIENTE[estado]].toLowerCase()}
            </button>
          )}
          <button popoverTarget={ramo.id} popoverTargetAction="hide" className="pill">
            Cerrar
          </button>
        </div>
      </div>
    </li>
  );
}
