---
name: ComoVaRorro
colors:
  ink: "#111111"
  paper: "#ededed"
  accent: "#fe4701"
  white: "#ffffff"
  error: "#ff8a5c"
typography:
  family: Overused Grotesk (Medium 500; Bold 700 solo en el RORRO gigante)
---

# Diseño

Referencia elegida por el usuario: sybiosme.com. Se recrea el lenguaje con código propio.

## Idea

El avance es una señal. En la portada, la onda va limpia hasta el porcentaje aprobado y es ruido después. Todo dato se dibuja con puntos sobre una grilla.

## Color

- La página parte en humo negro y termina en humo claro. El cambio ocurre al salir de los paneles.
- Naranjo solo para el avance y lo que pasa ahora: ramos en curso, la parte aprobada de la onda, el ritmo principal y la acción principal. Encima lleva texto `ink`, nunca blanco.
- Texto secundario: el mismo blanco o `ink` con opacidad 65% o más.

## Tipografía

Una sola familia. Títulos muy apretados (`tracking-tighter`, interlineado 1) con la segunda frase atenuada. El nombre gigante usa el corte Bold.

## Forma

- Botones de píldora; la flecha va en un círculo blanco que gira.
- Paneles de radio 24px en `ink` translúcido, sin bordes ni sombras. Solo las tarjetas del anillo llevan sombra.
- Gráficos: `Barras`, `Bloques` y `Senal` en `src/app/escena/puntos.tsx`. Sin otros tipos de gráfico.
- La malla copia el orden de la oficial: una columna por nivel, bloques con franja de SCT, barra de licenciatura entre el 8 y el 9, extracurriculares en un recuadro. En pantallas angostas se desplaza hacia el lado. Es el mismo componente (`src/app/malla.tsx`) en la portada y en `/admin`, donde el doble clic rota el estado.

## Movimiento

- Loader en la primera carga: señal de puntos con ruido que se ordena cuando el fondo ya está dibujado; una cortina con borde de puntos se corre hacia la derecha y suben las letras. Solo transform y opacity, para que no salte mientras carga.
- La onda de la portada se mueve siempre de forma continua: el ruido fluye y los puntos titilan de a poco, nunca saltan.
- Las barras de cuándo termina se cargan una vez al verse, semestre a semestre: ruido naranjo que se ordena.
- El scroll gira el anillo 3D (`src/app/escena/`).
- Con `prefers-reduced-motion`: loader sin movimiento, fondo quieto, barras completas y anillo como lista horizontal.
- Sin WebGL quedan los fondos planos de CSS.
