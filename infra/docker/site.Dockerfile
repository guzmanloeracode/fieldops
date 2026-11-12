# syntax=docker/dockerfile:1.7
# FieldOps Site: the static export of apps/site served by unprivileged nginx (infra/site).
FROM node:24-alpine AS base
RUN corepack enable && apk add --no-cache libc6-compat
ENV PNPM_HOME=/pnpm NEXT_TELEMETRY_DISABLED=1

FROM base AS pruner
WORKDIR /repo
COPY . .
RUN pnpm dlx turbo@2.11.10 prune @fieldops/site --docker
# Facts from outside the site package (CHANGELOG.md, ADRs, test counts) for the changelog and home pages.
RUN node apps/site/scripts/facts.mjs

FROM base AS builder
WORKDIR /repo
COPY --from=pruner /repo/out/json/ .
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --frozen-lockfile
COPY --from=pruner /repo/out/full/ .
COPY --from=pruner /repo/tsconfig.base.json ./tsconfig.base.json
COPY --from=pruner /repo/apps/site/src/generated ./apps/site/src/generated
# The commit is runtime env (40-version.sh), so a commit that doesn't touch the site reuses this build.
ARG SITE_VERSION=dev
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_SITE_VERSION=$SITE_VERSION NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
RUN NODE_OPTIONS=--max-old-space-size=1536 pnpm --filter @fieldops/site build

FROM nginxinc/nginx-unprivileged:1.29-alpine AS runner
ARG SITE_VERSION=dev
ENV SITE_VERSION=$SITE_VERSION WEB_UPSTREAM=http://web:3000 NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
COPY infra/site/default.conf.template /etc/nginx/templates/default.conf.template
COPY --chmod=755 infra/site/40-version.sh /docker-entrypoint.d/40-version.sh
COPY --from=builder --chown=101:101 /repo/apps/site/out /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:8080/version.json || exit 1
