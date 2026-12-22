# Local Setup Guide

See the root [README](../README.md#run-locally) for the maintained setup steps. This file is kept as a short entry point for contributors.

1. Install Java 17+, Maven 3.8+, Node.js 18+, npm, and Docker.
2. Start MongoDB from the repository root with `docker compose up -d mongodb`.
3. Configure `JWT_SECRET`, `MONGODB_URI`, and `FRONTEND_ORIGIN` in the backend terminal or IDE run configuration.
4. In `backend/`, run `mvn spring-boot:run`.
5. In `frontend/`, copy `.env.example` to `.env`, run `npm ci`, then `npm run dev`.
6. Open `http://localhost:5173`. Add a Gemini API key in Settings to enable live responses; without a key, Demo Mode is used.

Spring Boot does not automatically load `.env` files in this project; backend settings must be provided as operating-system environment variables or IDE run configuration values.
