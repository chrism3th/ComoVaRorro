/** Avisa el avance (0 a 1) de una sección con contenido sticky. Devuelve cómo dejar de escuchar. */
export function onAvance(section: HTMLElement, callback: (p: number) => void) {
  let frame = 0;
  const update = () => {
    frame = 0;
    const { top, height } = section.getBoundingClientRect();
    callback(Math.min(1, Math.max(0, -top / Math.max(1, height - innerHeight))));
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(update);
  };
  update();
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener("scroll", schedule);
    removeEventListener("resize", schedule);
  };
}

export const rampa = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export const sinMovimiento = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
