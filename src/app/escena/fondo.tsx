"use client";

import { useEffect, useRef } from "react";
import { avisarFondoListo } from "./loader";
import { rampa, sinMovimiento } from "./scroll";

const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// Humo suave, grilla de puntos y la onda: limpia hasta el avance, ruido después.
const FRAGMENT = `
precision highp float;
uniform vec2 size, mouse, band;
uniform float time, cell, hero, light, progress, scroll;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float smoke(vec2 p){
  vec2 q = vec2(noise(p + time * .05), noise(p + 7.3 - time * .04));
  return smoothstep(.12, .92, noise(p * .9 + q * 1.9 + vec2(0., scroll * .5)));
}
float wave(vec2 c){
  float x = c.x / size.x, y = c.y / size.y, aspect = size.x / size.y;
  float dirt = smoothstep(progress - .02, progress + .2, x);
  float near = exp(-pow((x - mouse.x) * 5., 2.)) * (mouse.y - .5) * .9;
  float swell = .35 + .65 * sin(3.1416 * x);
  float col = c.x / cell;
  float lit = 0.;
  for (int k = 0; k < 4; k++) {
    float f = float(k);
    float phase = x * aspect * (2.6 + f * .22) - time * (.55 + f * .06) + f * .5;
    // Ruido continuo en el espacio y en el tiempo: cada hebra se desordena por su cuenta, sin saltos.
    float drift = (noise(vec2(col * .055 - time * .22 + f * 19., time * .3)) - .5) * 1.5
      + (noise(vec2(col * .16 + time * .3 + f * 31., time * .5)) - .5) * .4;
    float off = swell * .6 * sin(phase) + near + drift * dirt - f * .06;
    // Se curva antes del borde de su franja, para no tapar textos.
    float line = band.x + band.y * .85 * off / sqrt(1. + off * off);
    float width = band.y * (.09 + .3 * pow(.5 + .5 * sin(phase * .5 + f * 1.4), 3.) + .2 * dirt);
    lit = max(lit, smoothstep(width, 0., abs(y - line)) * (1. - f * .16));
  }
  // Pasado el avance, cada punto se apaga y vuelve a su propio ritmo, de a poco.
  float seed = hash(floor(c / cell));
  float glow = .5 + .5 * sin(time * (.5 + seed) + seed * 40.);
  lit *= smoothstep(1., .75, abs(y - band.x) / band.y);
  return lit * mix(1., .15 + .75 * glow, dirt);
}
void main(){
  vec2 p = gl_FragCoord.xy / size.y;
  float s = smoke(p * 1.25);
  float dark = mix(mix(.025, .15, s), mix(.12, .34, s), hero);
  float tone = mix(dark, mix(.80, .97, s), light);
  vec2 center = (floor(gl_FragCoord.xy / cell) + .5) * cell;
  float d = length(gl_FragCoord.xy - center) / cell;
  tone += (light > .5 ? -.035 : .022) * smoothstep(.2, .1, d);
  vec3 color = vec3(tone);
  if (hero > .001) {
    float lit = wave(center) * hero;
    // Borde de un pixel: puntos redondos que crecen y se achican, sin aparecer de golpe.
    float dotMask = smoothstep(.75, -.75, (d - lit * .46) * cell) * smoothstep(.02, .3, lit);
    // Naranja lo aprobado, blanco lo que falta.
    float hecho = step(center.x / size.x, progress);
    color = mix(color, mix(vec3(1.), vec3(.996, .278, .004), hecho), dotMask);
  }
  gl_FragColor = vec4(color, 1.);
}`;

export function Fondo({ percent }: { percent: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return avisarFondoListo();
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    // Preguntar por el resultado antes de tiempo congela la pantalla, con loader y todo.
    const paralelo = gl.getExtension("KHR_parallel_shader_compile");
    let espera = 0;
    let limpiar: (() => void) | undefined;
    const revisar = () => {
      if (paralelo && !gl.getProgramParameter(program, paralelo.COMPLETION_STATUS_KHR))
        espera = requestAnimationFrame(revisar);
      else limpiar = arrancar();
    };
    const arrancar = () => {
      // Sin shader queda el fondo plano de CSS, que ya es legible.
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        avisarFondoListo();
        return;
      }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(program, 0, "p");
      gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
      const u = (name: string) => gl.getUniformLocation(program, name);
      const uniforms = {
        size: u("size"), band: u("band"), mouse: u("mouse"), time: u("time"), cell: u("cell"),
        hero: u("hero"), light: u("light"), progress: u("progress"), scroll: u("scroll"),
      };

      const root = document.documentElement;
      const claro = document.getElementById("claro");
      const onda = document.getElementById("onda");
      const still = sinMovimiento();
      const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
      let frame = 0;

      const resize = () => {
        const dpr = Math.min(devicePixelRatio, 1.5);
        canvas.width = Math.round(innerWidth * dpr);
        canvas.height = Math.round(innerHeight * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.size, canvas.width, canvas.height);
        gl.uniform1f(uniforms.cell, Math.round((innerWidth < 700 ? 5 : 6) * dpr));
      };
      const draw = (now: number) => {
        // Aclara justo antes de que entre la parte clara, que lleva texto oscuro.
        const entrada = claro ? claro.getBoundingClientRect().top / innerHeight : 2;
        const light = 1 - rampa(0.88, 1.15, entrada);
        mouse.x += (mouse.tx - mouse.x) * 0.07;
        mouse.y += (mouse.ty - mouse.y) * 0.07;
        // La onda vive en el espacio que la portada le deja, para no tapar textos.
        const franja = onda?.getBoundingClientRect();
        if (franja)
          gl.uniform2f(
            uniforms.band,
            1 - (franja.top + franja.height / 2) / innerHeight,
            franja.height / 2 / innerHeight,
          );
        gl.uniform2f(uniforms.mouse, mouse.x, mouse.y);
        gl.uniform1f(uniforms.time, still ? 4 : now / 1000);
        gl.uniform1f(uniforms.hero, 1 - rampa(0.35, 1.1, scrollY / innerHeight));
        gl.uniform1f(uniforms.light, light);
        gl.uniform1f(uniforms.progress, percent / 100);
        gl.uniform1f(uniforms.scroll, scrollY / innerHeight);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const loop = (now: number) => {
        draw(now);
        frame = requestAnimationFrame(loop);
      };
      const redraw = () => still && draw(0);
      const onResize = () => {
        resize();
        redraw();
      };
      const onPointer = (e: PointerEvent) => {
        mouse.tx = e.clientX / innerWidth;
        mouse.ty = 1 - e.clientY / innerHeight;
      };

      resize();
      root.classList.add("gl");
      draw(performance.now());
      // Dos cuadros después, el primero ya está en pantalla.
      requestAnimationFrame(() => requestAnimationFrame(avisarFondoListo));
      if (!still) {
        frame = requestAnimationFrame(loop);
        addEventListener("pointermove", onPointer, { passive: true });
      }
      addEventListener("scroll", redraw, { passive: true });
      addEventListener("resize", onResize);
      return () => {
        cancelAnimationFrame(frame);
        removeEventListener("pointermove", onPointer);
        removeEventListener("scroll", redraw);
        removeEventListener("resize", onResize);
        root.classList.remove("gl");
      };
    };
    revisar();
    return () => {
      cancelAnimationFrame(espera);
      limpiar?.();
    };
  }, [percent]);

  return <canvas ref={ref} aria-hidden className="fixed inset-0 -z-10 h-full w-full" />;
}
