<div align="center">

# StudySpark — AI Study Assistant

**Turn study notes into concise summaries, practice quizzes, and revision flashcards.**

![Java 17](https://img.shields.io/badge/Java-17-orange?logo=openjdk)
![Spring Boot 3.2](https://img.shields.io/badge/Spring%20Boot-3.2-brightgreen?logo=springboot)
![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb)
![Gemini API](https://img.shields.io/badge/AI-Gemini%20API-8E75B2?logo=google)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

</div>

StudySpark is a full-stack learning application. A student can paste notes or upload a text/PDF file, then generate a summary, multiple-choice quiz, and flashcards from the extracted text. The frontend is built with React and Vite; the backend exposes REST APIs using Spring Boot and stores user and study data in MongoDB.

## Screenshots

| Home | Generate study aids | Quiz |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![Generate](docs/screenshots/generate.png) | ![Quiz](docs/screenshots/quiz.png) |

| Login | Registration | Flashcards |
|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Register](docs/screenshots/register.png) | ![Flashcards](docs/screenshots/flashcards.png) |

| Quiz history | API key settings | |
|---|---|---|
| ![Quiz history](docs/screenshots/my-quizzes.png) | ![Settings](docs/screenshots/settings.png) | |

## Features

- **Study material input:** paste text or choose a `.txt` or `.pdf` file. PDF text is extracted in the browser with PDF.js.
- **AI study aids:** generate a short summary, five multiple-choice questions, and five to seven flashcards in one combined Gemini request.
- **Demo mode:** when no Gemini key is provided, the backend returns sample responses so the user can explore the main flow.
- **Authentication:** register and sign in with JWT-based authentication; passwords are encoded with BCrypt.
- **Quiz history:** save, view, and delete quiz attempts.
- **Flashcard decks:** save, view, and delete revision decks and individual cards.
- **Profile:** view and update the signed-in user's profile details. The API returns only public profile fields, not the password hash.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, PDF.js, React Icons, CSS |
| Backend | Java 17, Spring Boot 3.2.5, Spring Security, Spring WebFlux `WebClient`, JJWT |
| Database | MongoDB, Spring Data MongoDB |
| AI | Google Gemini Developer API (`generateContent`) |
| Tooling | Maven, npm, Docker Compose |

## Architecture

```mermaid
flowchart LR
    A[Student] --> B[React + Vite frontend]
    B -->|REST + JWT| C[Spring Boot API]
    C --> D[(MongoDB)]
    C -->|x-goog-api-key| E[Gemini Developer API]
    B -->|PDF.js extracts text in browser| B
```

The browser extracts text from selected PDF files and sends the resulting text to the backend. The backend generates the study aids and returns structured JSON to the frontend. Quiz attempts and flashcard decks are persisted in MongoDB.

## Repository structure

```text
Ai-study-assistant/
├── backend/
│   ├── src/main/java/com/aiassistant/studyassistant/
│   │   ├── config/          # Web client and application configuration
│   │   ├── controller/      # REST API controllers
│   │   ├── dto/              # Request and response objects
│   │   ├── model/            # MongoDB documents and study models
│   │   ├── repository/       # Spring Data MongoDB repositories
│   │   ├── security/         # JWT filter, token utility, security config
│   │   └── service/          # Gemini, quiz, flashcard, and user logic
│   ├── src/main/resources/application.properties
│   ├── .env.example
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── context/          # Authentication and user contexts
│   │   ├── pages/            # App pages
│   │   ├── services/         # API calls
│   │   ├── styles/           # CSS stylesheets
│   │   └── utils/            # PDF parsing and text helpers
│   ├── public/
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── screenshots/
│   ├── api-endpoints.md
│   ├── architecture.md
│   ├── db-schema.md
│   ├── llm-flow.md
│   ├── publish-to-github.md
│   └── setup-guide.md
├── docker-compose.yml
├── .gitignore
├── LICENSE
└── README.md
```

## Run locally

### Prerequisites

- Java 17 or newer
- Maven 3.8 or newer
- Node.js 18 or newer and npm
- Docker Desktop (recommended for running MongoDB) or a local MongoDB instance

### 1. Start MongoDB

From the project root:

```bash
docker compose up -d mongodb
```

The Compose file starts MongoDB only; it does not start the frontend or backend.

### 2. Configure and start the backend

Open a terminal in `backend/`. Set the required environment variables in that terminal (or in your IDE run configuration). Spring Boot does not automatically load `.env` files.

**macOS / Linux:**

```bash
export JWT_SECRET="$(openssl rand -base64 48)"
export MONGODB_URI="mongodb://localhost:27017/studyAssistantDB"
export FRONTEND_ORIGIN="http://localhost:5173"
mvn spring-boot:run
```

**Windows PowerShell:**

```powershell
$env:JWT_SECRET = "<paste-a-long-random-base64-secret-here>"
$env:MONGODB_URI = "mongodb://localhost:27017/studyAssistantDB"
$env:FRONTEND_ORIGIN = "http://localhost:5173"
mvn spring-boot:run
```

Create a strong random Base64 secret for `JWT_SECRET`; do not use a sample or a committed value in a deployed environment. The backend listens on `http://localhost:8080`.

### 3. Configure and start the frontend

Open a second terminal in `frontend/`. Copy `.env.example` to `.env` if you need a non-default API URL, then run:

```bash
npm ci
npm run dev
```

Vite serves the app at `http://localhost:5173`. The default API base URL is `http://localhost:8080/api`.

### 4. Enable real Gemini responses

The application opens in Demo Mode when no Gemini key has been saved. To use live Gemini responses:

1. Open the Settings page in StudySpark.
2. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
3. Paste the key into the Settings page and save it.
4. Return to Generate Study Aids and submit notes.

The frontend stores the key in browser `localStorage` and sends it to the StudySpark backend in the `X-Gemini-Key` header for AI-generation requests. The backend forwards it to Google using the `x-goog-api-key` header. Use this feature only on a device and deployment you trust; never commit an actual API key.

## Main API routes

All routes except `/api/auth/register` and `/api/auth/login` require `Authorization: Bearer <token>`. The AI-generation routes accept an optional `X-Gemini-Key` header; without it, the backend returns demo responses.

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Register an account |
| `POST` | `/api/auth/login` | Sign in and receive a JWT |
| `POST` | `/api/summaries/generate-all` | Generate summary, quiz, and flashcards together |
| `POST` | `/api/summaries` | Generate a summary |
| `POST` | `/api/quizzes` | Generate a quiz |
| `POST` | `/api/quizzes/save` | Save a quiz attempt |
| `GET` | `/api/quizzes/history` | Get the signed-in user's quiz history |
| `DELETE` | `/api/quizzes/{attemptId}` | Delete a quiz attempt |
| `POST` | `/api/flashcards` | Generate flashcards |
| `POST` | `/api/flashcards/decks` | Save a flashcard deck |
| `GET` | `/api/flashcards/decks` | List saved decks |
| `DELETE` | `/api/flashcards/decks/{deckId}` | Delete a deck |
| `DELETE` | `/api/flashcards/decks/{deckId}/cards?term=...` | Delete a card from a deck |
| `GET` | `/api/users/profile` | Get the signed-in user's profile |
| `PUT` | `/api/users/profile` | Update the signed-in user's email |

See [`docs/api-endpoints.md`](docs/api-endpoints.md) for request and response examples. To publish this prepared source into the existing GitHub repository without replacing its history, follow [`docs/publish-to-github.md`](docs/publish-to-github.md).

## Notes and current limitations

- The PDF parser extracts selectable text in the browser; scanned PDFs that contain only images need OCR, which is not implemented.
- AI output is generated content and should be checked before relying on it for exam preparation.
- Gemini availability and model IDs can change; the model URL is configurable with `GEMINI_API_URL`.
- There is no deployment configuration for a production domain included yet. Set `FRONTEND_ORIGIN`, `MONGODB_URI`, `JWT_SECRET`, and `VITE_API_BASE_URL` appropriately before deploying.

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE).

---

Built by [Aaditya Vijay](https://github.com/aaditya-loops) · B.Tech CSE, IIIT Kota
