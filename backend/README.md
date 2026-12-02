# PulseWorks API

The Express API is started separately from the Vite frontend:

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to the MongoDB connection string, with credentials supplied privately via `.env`.
3. Set `CORS_ORIGINS` to a comma-separated list of exact frontend origins.
4. Run `npm run dev:api` for development or `npm run start:api` to start the API.

The API listens on port `3000` by default. `GET /health` checks liveness; CRUD endpoints are under `/api/tasks` and `/api/users`. List endpoints return at most 100 records. Request bodies are allowlisted and validated; unknown fields are rejected. Responses use `{ "data": ... }` and errors use `{ "error": ... }`.

The user and task CRUD endpoints do not include authentication or authorization. Do not expose them to untrusted clients until access control is added.
