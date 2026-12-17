FROM node:26.15.1-bookworm-slim@sha256:f0998f07e1c8e9b5a537a36d4ca451c4a396716763543034a03d417f437af702 AS base
ENV COREPACK_HOME=/usr/local/share/corepack \
    PNPM_HOME=/home/node/.local/share/pnpm \
    npm_config_store_dir=/home/node/.local/share/pnpm/store
ENV PATH="${PNPM_HOME}:${PATH}"
RUN npm install -g corepack@0.37.0 \
 && corepack enable \
 && corepack prepare pnpm@12.29.0 --activate \
 && pnpm --version \
 && mkdir -p /app/node_modules /home/node/.local/share/pnpm/store \
 && chown -R node:node /app /home/node/.local "${COREPACK_HOME}"

FROM base AS check
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
RUN apt-get update \
 && apt-get install -y --no-install-recommends make \
 && rm -rf /var/lib/apt/lists/*
RUN npx -y playwright@1.66.0 install --with-deps chromium \
 && chmod -R a+rX /ms-playwright
USER node
WORKDIR /app
