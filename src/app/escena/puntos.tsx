/** Barras de puntos: cada columna se llena según su valor (0 a 1). */
export function Barras({ values, rows = 10 }: { values: number[]; rows?: number }) {
  const lleno: string[] = [];
  const vacio: string[] = [];
  values.forEach((value, i) => {
    const altura = Math.round(value * rows);
    for (let r = 0; r < rows; r++)
      for (const dx of [0, 5, 10])
        (r < altura ? lleno : vacio).push(`M${i * 20 + dx + 3} ${(rows - r) * 5 - 2}h0`);
  });
  return <Puntos width={values.length * 20 - 4} height={rows * 5 + 2} lleno={lleno} vacio={vacio} />;
}

/** Un bloque de puntos por elemento; llenos los primeros `value`. */
export function Bloques({ value, total, columns }: { value: number; total: number; columns: number }) {
  const lleno: string[] = [];
  const vacio: string[] = [];
  for (let i = 0; i < total; i++)
    for (const dx of [0, 5, 10])
      for (const dy of [0, 5, 10])
        (i < value ? lleno : vacio).push(
          `M${(i % columns) * 20 + dx + 3} ${Math.floor(i / columns) * 20 + dy + 3}h0`,
        );
  return (
    <Puntos width={columns * 20 - 4} height={Math.ceil(total / columns) * 20 - 4} lleno={lleno} vacio={vacio} />
  );
}

/** Una señal por ramo: más filo, más ciclos. */
export function Senal({ filo, seed }: { filo: number; seed: number }) {
  const gruesos: string[][] = [[], [], []];
  for (let x = 0; x < 56; x++)
    for (let y = 0; y < 20; y++) {
      const linea = 10 + Math.sin((x / 56) * filo * 6.283 + seed) * (3 + filo) * Math.sin((x / 56) * 3.1416);
      const lejos = Math.abs(y - linea);
      const i = lejos < 1 ? 2 : lejos < 2.2 ? 1 : 0;
      gruesos[i].push(`M${x * 6 + 3} ${y * 6 + 3}h0`);
    }
  return (
    <svg aria-hidden viewBox="0 0 336 120" className="w-full" stroke="currentColor" strokeLinecap="round">
      {gruesos.map((d, i) => (
        <path key={i} d={d.join("")} strokeWidth={[1, 3, 5][i]} opacity={[0.4, 0.8, 1][i]} />
      ))}
    </svg>
  );
}

function Puntos({ width, height, lleno, vacio }: { width: number; height: number; lleno: string[]; vacio: string[] }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${width} ${height}`} className="max-h-36 w-full" stroke="currentColor" strokeLinecap="round">
      <path d={vacio.join("")} strokeWidth={1.4} opacity={0.4} />
      <path d={lleno.join("")} strokeWidth={4} />
    </svg>
  );
}
