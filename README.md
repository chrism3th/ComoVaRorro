# ComoVaRorro

Template de [Next.js](https://nextjs.org) 16 (App Router) con React 19, TypeScript, Tailwind CSS 4, ESLint y Vitest.

## Uso

Requiere Node.js 26+ y [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Abre <http://localhost:3000> y edita `src/app/page.tsx`.

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción |
| `pnpm start` | Sirve el build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Genera los tipos de rutas y corre TypeScript |
| `pnpm test` | Tests con Vitest |

GitHub Actions corre lint, tipos, tests y build en cada push a `main` y en cada PR. Dependabot propone actualizaciones cada semana.
