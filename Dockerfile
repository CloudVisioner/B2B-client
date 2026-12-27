# Production image of the Next.js frontend. Local development does not use it.
ARG NODE_VERSION=25.4.0

FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /app
# NEXT_PUBLIC_* values are public (they end up in the browser). Never put a secret here.
ARG NEXT_PUBLIC_API_GRAPHQL_URL
ARG NEXT_PUBLIC_PUBLIC_CHAT_WS_URL
ARG NEXT_PUBLIC_CHATBASE_CHATBOT_ID
ENV NEXT_PUBLIC_API_GRAPHQL_URL=$NEXT_PUBLIC_API_GRAPHQL_URL \
    NEXT_PUBLIC_PUBLIC_CHAT_WS_URL=$NEXT_PUBLIC_PUBLIC_CHAT_WS_URL \
    NEXT_PUBLIC_CHATBASE_CHATBOT_ID=$NEXT_PUBLIC_CHATBASE_CHATBOT_ID \
    NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./

FROM base AS deps
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

FROM base AS build
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next ./.next
COPY --chown=node:node next.config.js ./
COPY --chown=node:node public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"]
CMD ["node_modules/.bin/next", "start", "-p", "3000", "-H", "0.0.0.0"]
