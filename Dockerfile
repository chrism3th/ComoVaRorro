# syntax=docker/dockerfile:1
FROM node:26-alpine3.25 AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 STANDALONE=1 DATABASE_PATH=:memory:
# Sin símbolos de depuración, Node pesa 24 MB menos.
RUN apk add --no-cache binutils && strip /usr/local/bin/node && npm install --global pnpm@12.21.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm-store pnpm install --frozen-lockfile --store-dir /pnpm-store
COPY . .
RUN --mount=type=cache,target=/app/.next/cache pnpm build && mv .next/static .next/standalone/.next/static

# Alpine con solo el binario de Node: sin npm, yarn ni dependencias de desarrollo.
FROM alpine:3.25
RUN apk add --no-cache libstdc++ libatomic \
  && adduser -D -u 1000 app \
  && install -d -o app -g app /data
COPY --from=build /usr/local/bin/node /usr/local/bin/node
COPY --from=build --chown=app:app /app/.next/standalone /app
WORKDIR /app
USER app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 DATABASE_PATH=/data/app.db
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --start-interval=1s CMD wget -qO /dev/null http://127.0.0.1:3000/ || exit 1
CMD ["node", "server.js"]
