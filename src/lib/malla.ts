// Plan de diciembre 2025: https://icelectronica.ufro.cl/images/2026/01/07/malla-dec25-ingenieria-civil-electronica.jpg
// `filo` (dificultad, 1 a 5) y `nota` son inventados: la UFRO no publica datos por ramo.
type Row = [id: string, name: string, sct: number, filo: number, nota: string];

const levels: { ramos: Row[]; extras?: Row[] }[] = [
  {
    ramos: [
      ["ingenieria-sociedad", "Ingeniería y Sociedad", 4, 1, "Leer, opinar y descubrir que la ingeniería también es gente."],
      ["fundamentos-calculo", "Fundamentos de Cálculo", 6, 4, "El primer filtro. Funciones, límites y adiós a la confianza del colegio."],
      ["algebra", "Álgebra", 6, 4, "Demostrar cosas que parecían obvias. No lo eran."],
      ["quimica", "Introducción a la Química", 5, 3, "Balancear ecuaciones para una carrera de cables."],
      ["habilidades-comunicativas", "Habilidades Comunicativas en Ingeniería", 3, 1, "Presentar sin leer la diapositiva. Más difícil de lo que suena."],
    ],
  },
  {
    ramos: [
      ["intro-diseno", "Introducción al Diseño de Ingeniería", 5, 2, "Primer proyecto en grupo: uno trabaja, cuatro presentan."],
      ["calculo-una-variable", "Cálculo en una Variable", 6, 5, "Integrales. Siempre faltó el +C."],
      ["matematica-computacion", "Matemática para la Computación", 4, 3, "Lógica y conjuntos: pensar como el computador, pero con sueño."],
      ["fisica-1", "Física I", 6, 4, "Bloques que bajan por planos sin roce que no existen."],
      ["laboratorio-ciencias", "Laboratorio de Ciencias", 5, 2, "Medir tres veces y culpar al error instrumental."],
    ],
  },
  {
    ramos: [
      ["ecodiseno", "Fundamentos de Ecodiseño", 4, 1, "Diseñar sin dejar la escoba en el planeta."],
      ["calculo-multivariable", "Cálculo Multivariable", 5, 5, "Lo mismo de antes, pero ahora en 3D."],
      ["algebra-lineal", "Álgebra Lineal", 5, 4, "Matrices, vectores propios y reducir filas hasta soñar con ceros."],
      ["fisica-2", "Física II", 6, 4, "Segunda vuelta con la física, ahora con más integrales."],
      ["electivo-ingenieria", "Electivo de Ingeniería", 3, 2, "Se elige con cuidado, o sea, por horario."],
      ["taller-programacion", "Taller de Programación", 3, 3, "Faltaba un punto y coma."],
    ],
    extras: [["ingles-principiante", "Inglés Principiante", 0, 1, "The first step."]],
  },
  {
    ramos: [
      ["taller-diseno", "Taller de Diseño de Ingeniería", 6, 3, "El prototipo funcionaba en la casa, profe."],
      ["probabilidad", "Probabilidad y Estadística para Ingeniería", 5, 4, "La probabilidad de aprobar también se estudia."],
      ["ecuaciones-diferenciales", "Ecuaciones Diferenciales", 6, 5, "Adivinar la solución y comprobar que era esa."],
      ["fisica-3", "Física III", 5, 4, "La tercera es la vencida, ojalá."],
      ["estructura-datos", "Estructura de Datos y Algoritmos", 4, 4, "Árboles que crecen hacia abajo."],
      ["formacion-general-1", "Electivo de Formación General I", 3, 1, "Un respiro con créditos."],
    ],
  },
  {
    ramos: [
      ["economia", "Economía y Finanzas Empresariales", 5, 2, "Aprender por qué no alcanza la plata."],
      ["electromagnetica", "Ingeniería Electromagnética", 6, 5, "Maxwell escribió cuatro ecuaciones y arruinó miles de semestres."],
      ["herramientas-senales", "Herramientas de Señales", 5, 4, "Fourier: todo es una suma de senos, incluso el sufrimiento."],
      ["semiconductores", "Dispositivos Semiconductores", 5, 4, "Ni conducen ni aíslan. Indecisos, como uno."],
      ["protocolos-embebidos", "Protocolos de Comunicaciones y Sistemas Embebidos", 6, 3, "Hacer parpadear un LED, versión profesional."],
      ["formacion-general-2", "Electivo de Formación General II", 3, 1, "Segundo respiro."],
    ],
    extras: [["ingles-basico", "Inglés Básico", 0, 1, "Ya se entienden los datasheets, casi."]],
  },
  {
    ramos: [
      ["evaluacion-proyectos", "Formulación y Evaluación de Proyectos", 4, 2, "VAN, TIR y un Excel que nadie más entiende."],
      ["electronica-digital", "Electrónica Digital", 6, 3, "Unos, ceros y un cable suelto."],
      ["procesamiento-senales", "Procesamiento Digital de Señales", 4, 4, "Fourier vuelve, ahora discreto."],
      ["redes-electricas", "Redes Eléctricas", 6, 4, "Kirchhoff hasta en la sopa."],
      ["sistemas-comunicaciones", "Sistemas de Comunicaciones", 5, 4, "Modular, transmitir y rezar contra el ruido."],
      ["formacion-general-3", "Electivo de Formación General III", 3, 1, "Tercer respiro. Queda uno."],
    ],
    extras: [["ingles-preintermedio", "Inglés Preintermedio", 0, 2, "Now we are talking."]],
  },
  {
    ramos: [
      ["negocios-innovadores", "Diseño de Negocios Innovadores", 4, 2, "Pitch de tres minutos para una app que nadie pidió."],
      ["sistemas-digitales", "Sistemas Digitales", 6, 4, "Electrónica Digital, pero en serio."],
      ["circuitos-1", "Circuitos Electrónicos I", 6, 5, "Transistores: funcionan hasta que hay que entenderlos."],
      ["maquinas-electricas", "Máquinas Eléctricas", 5, 4, "Motores, transformadores y respeto por los 380 volts."],
      ["comunicaciones-digitales", "Comunicaciones Digitales", 5, 4, "Mandar bits y que lleguen los mismos."],
    ],
  },
  {
    ramos: [
      ["empresas-tecnologicas", "Taller de Empresas Tecnológicas", 5, 2, "Jugar a la startup, con nota."],
      ["microprocesadores", "Estructura de Microprocesadores", 5, 4, "Assembler: conversar con la máquina en su idioma."],
      ["circuitos-2", "Circuitos Electrónicos II", 6, 5, "Volvieron los transistores, y trajeron amigos."],
      ["electronica-potencia", "Electrónica de Potencia", 6, 4, "Si sale humo, era de potencia."],
      ["control-automatico", "Control Automático", 5, 5, "Laplace, polos y ceros. Que sea estable, por favor."],
      ["formacion-general-4", "Electivo de Formación General IV", 3, 1, "El último respiro."],
    ],
    extras: [
      ["ingles-intermedio", "Inglés Intermedio", 0, 2, "Casi bilingüe en el currículum."],
      ["suficiencia-ingles", "Examen de Suficiencia Inglés", 12, 3, "Doce créditos en un examen. El más rentable de la malla."],
    ],
  },
  {
    ramos: [
      ["proyectos-electronicos", "Diseño de Proyectos Electrónicos", 5, 3, "Todo lo aprendido en una sola placa."],
      ["redes-datos", "Redes de Datos", 6, 3, "Al final siempre era el DNS."],
      ["especialidad-1", "Electivo de Especialidad I", 4, 3, "Por fin elegir lo que a uno le gusta."],
      ["automatizacion", "Automatización Industrial", 6, 3, "PLC, sensores y olor a pega de verdad."],
      ["control-avanzado", "Control Avanzado", 6, 5, "Control Automático era la introducción."],
    ],
    extras: [["practica-1", "Práctica de Estudios I", 6, 2, "Primer verano sin verano."]],
  },
  {
    ramos: [
      ["capstone", "Capstone Multidisciplinario", 5, 4, "El jefe final en grupo."],
      ["especialidad-2", "Electivo de Especialidad II", 4, 3, "Más de lo bueno."],
      ["especialidad-3", "Electivo de Especialidad III", 4, 3, "Ya se huele el título."],
      ["especialidad-4", "Electivo de Especialidad IV", 4, 3, "El último electivo."],
      ["laboratorio-control", "Laboratorio de Control", 6, 4, "La teoría de control conoce la realidad."],
      ["etica", "Ética Profesional", 3, 1, "No usar los poderes para el mal."],
    ],
    extras: [
      ["vinculacion", "Actividad de Vinculación con Entorno Profesional", 2, 1, "Conocer gente que ya salió. Existen."],
      ["extracurriculares", "Actividades Extracurriculares", 3, 1, "Créditos por tener vida."],
      ["practica-2", "Práctica de Estudios II", 6, 2, "Ahora sí dejan tocar los equipos."],
    ],
  },
  { ramos: [["titulacion", "Actividad de Titulación", 29, 5, "El jefe final. 812 horas y un empaste."]] },
];

export const RAMOS = levels.flatMap(({ ramos, extras = [] }, i) =>
  [...ramos, ...extras].map(([id, name, sct, filo, nota], j) => ({
    id, name, sct, filo, nota,
    level: i + 1,
    extra: j >= ramos.length,
  })),
);
export type Ramo = (typeof RAMOS)[number];

export const LEVELS = levels.map((_, i) => ({
  level: i + 1,
  ramos: RAMOS.filter((r) => r.level === i + 1),
}));

export const sumSct = (ramos: Ramo[]) => ramos.reduce((n, r) => n + r.sct, 0);

export const TOTAL_SCT = sumSct(RAMOS);
// Reglamento de pregrado UFRO 2019: 1 SCT son 28 horas y se inscriben máximo 46 por semana.
export const HOURS_PER_SCT = 28;
export const MAX_WEEKLY_HOURS = 46;

export type Estado = "pendiente" | "cursando" | "aprobado";
export const SIGUIENTE: Record<Estado, Estado> = {
  pendiente: "cursando",
  cursando: "aprobado",
  aprobado: "pendiente",
};
export type Avance = {
  aprobados: ReadonlySet<string>;
  cursando: ReadonlySet<string>;
  ingreso: number | null;
};

export const getEstado = (id: string, { aprobados, cursando }: Avance): Estado =>
  aprobados.has(id) ? "aprobado" : cursando.has(id) ? "cursando" : "pendiente";

// Semestres contados desde el año 0. En diciembre ya se cuenta desde marzo.
function semestreActual(now: Date) {
  const month = now.getMonth();
  return now.getFullYear() * 2 + (month === 11 ? 2 : month >= 7 ? 1 : 0);
}

const RITMOS = [
  { name: "Sin echarte ninguno", semesters: 11, detail: "la malla tal cual" },
  // Acreditación 2018: dos semestres sobre la duración nominal.
  { name: "Como el promedio UFRO", semesters: 13, detail: "dos semestres extra" },
  // SIES 2023, Ingeniería Civil Electrónica en todo Chile.
  { name: "Como el promedio de Chile", semesters: 16.1, detail: "16,1 semestres en total" },
];

export function getStats(avance: Avance, now: Date) {
  const done = RAMOS.filter((r) => avance.aprobados.has(r.id));
  const pending = RAMOS.filter((r) => !avance.aprobados.has(r.id));
  const doneSct = sumSct(done);
  const pendingSct = TOTAL_SCT - doneSct;
  const start = semestreActual(now);
  const cursados = avance.ingreso === null ? 0 : start - avance.ingreso * 2;

  const ritmo = (name: string, detail: string, sctPorSemestre: number) => {
    // El margen evita que 330 / (330 / 11) redondee hacia arriba.
    const left = Math.ceil(pendingSct / sctPorSemestre - 1e-9);
    const last = start + left - 1;
    return {
      name,
      detail,
      left,
      end: `${(last % 2) + 1}° semestre de ${Math.floor(last / 2)}`,
    };
  };

  return {
    done,
    pending,
    doneSct,
    pendingSct,
    // floor: 100% solo cuando de verdad terminó.
    percent: Math.floor((doneSct / TOTAL_SCT) * 100),
    ritmos: RITMOS.map((r) => ritmo(r.name, r.detail, TOTAL_SCT / r.semesters)),
    // Solo existe si hay año de ingreso y créditos para medir.
    ritmoReal:
      cursados > 0 && doneSct > 0
        ? ritmo(
            "A tu ritmo",
            `${Math.round(doneSct / cursados)} SCT por semestre desde ${avance.ingreso}`,
            doneSct / cursados,
          )
        : null,
    licenciatura: pending.filter(
      (r) => r.level <= 8 && (!r.extra || r.id === "suficiencia-ingles"),
    ).length,
    // Primero lo que cursa, después lo pendiente en orden de malla.
    next: pending
      .toSorted(
        (a, b) =>
          Number(avance.cursando.has(b.id)) - Number(avance.cursando.has(a.id)),
      )
      .slice(0, 8),
  };
}
