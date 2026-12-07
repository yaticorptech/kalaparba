# The application server, as Railway builds it.
# Node 22.13 or newer is needed for the built-in SQLite database.
FROM node:22-slim
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY *.mjs ./

ENV NODE_ENV=production
# Railway sets PORT; the server listens on it.
CMD ["node", "--disable-warning=ExperimentalWarning", "index.mjs"]
