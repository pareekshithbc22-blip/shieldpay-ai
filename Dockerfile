# Builds the whole app, website and AI agents, as one service. Used by Render, see render.yaml.
FROM node:22-slim AS website
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
ENV VITE_ONLINE=1
RUN npm run build

FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 SHIELDPAY_PUBLIC=1
WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/app ./app
COPY --from=website /app/frontend/dist /app/frontend/dist
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
