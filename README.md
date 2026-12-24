# ComoVaRorro

Cómo va Rorro en Ingeniería Civil Electrónica (UFRO). La portada es pública y muestra el avance; en `/admin` Rorro marca los ramos aprobados.

Hecho con [Next.js](https://nextjs.org) 16 (App Router) con React 19, TypeScript, Tailwind CSS 4, ESLint y Vitest.

## Uso

Requiere Node.js 26+ y [pnpm](https://pnpm.io).

```bash
pnpm install
cp .env.example .env   # y complétalo
pnpm dev
```

Abre <http://localhost:3000> y marca ramos en `/admin`.

La malla, los créditos y las estadísticas están en `src/lib/malla.ts`.

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción |
| `pnpm start` | Sirve el build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Genera los tipos de rutas y corre TypeScript |
| `pnpm test` | Tests con Vitest |

## Login

Hay un solo usuario, definido en `.env`. La sesión es un JWT en una cookie `httpOnly` que dura 30 días; para cerrar todas las sesiones, cambia `AUTH_SECRET`.

`src/proxy.ts` protege `/admin`; el resto es público. **Las Server Actions con datos privados deben validar la sesión ellas mismas** con `isValidSession` (`src/lib/session.ts`), porque se pueden invocar desde cualquier página pública.

En producción la cookie exige HTTPS.

## Datos

Los ramos aprobados viven en `data/app.db` (SQLite, fuera de git; se cambia con `DATABASE_PATH`). Necesita disco persistente, así que no sirve en Vercel.

## Deploy con Docker

Necesitas un servidor Linux con [Docker](https://docs.docker.com/engine/install/), los puertos 80 y 443 abiertos y un dominio cuyo registro DNS `A` apunte a su IP. Caddy saca y renueva el certificado HTTPS solo.

```bash
git clone https://github.com/chrism3th/ComoVaRorro.git
cd ComoVaRorro
cp .env.example .env          # complétalo, incluido DOMAIN
docker compose up -d --build
```

| Para | Comando |
| --- | --- |
| Actualizar | `git pull && docker compose up -d --build` |
| Aplicar cambios de `.env` | `docker compose up -d` |
| Ver logs | `docker compose logs -f app` |
| Respaldar los datos | `docker compose cp app:/data/app.db respaldo.db` |
| Apagar | `docker compose down` |

Los datos viven en el volumen `datos` y sobreviven a las actualizaciones. **`docker compose down -v` los borra.** Corre una sola copia de la app, porque SQLite es un archivo local.

Si tu plataforma ya da HTTPS (Coolify, Dokploy, Railway, Fly.io), usa solo el `Dockerfile`: puerto `3000`, un disco persistente en `/data` con permiso de escritura para el usuario `1000` y las variables `AUTH_*`.

## CI

GitHub Actions corre lint, tipos, tests y build en cada push a `main` y en cada PR. Dependabot propone actualizaciones cada semana.
