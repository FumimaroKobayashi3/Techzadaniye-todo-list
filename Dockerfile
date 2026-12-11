FROM node:24-alpine AS frontend-builder
WORKDIR /app/front
COPY front/package*.json ./
RUN npm install
COPY front/ ./
RUN npm run build

FROM node:24-alpine
WORKDIR /app/back

COPY back/package*.json ./
RUN npm install --omit=dev

COPY back/ ./
COPY --from=frontend-builder /app/front/dist /app/front/dist

RUN mkdir -p /app/back/data

ENV NODE_ENV=production
ENV PORT=8000
EXPOSE 8000

CMD ["node", "main.js"]
