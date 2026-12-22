# Application Architecture

```mermaid
flowchart TD
    U[Student] --> UI[React + Vite frontend]
    UI -->|PDF.js text extraction / pasted text| UI
    UI -->|REST request + JWT| API[Spring Boot REST API]
    API --> DB[(MongoDB)]
    API -->|x-goog-api-key| GEM[Gemini Developer API]
    GEM --> API
    API --> UI
```

The main path is `frontend/src/pages/Notes.jsx` → `POST /api/summaries/generate-all` → `LLMService.generateAllStudyAids`. When an API key is provided, the service makes one Gemini request and parses the response into a summary, quiz questions, and flashcards. Without a key, it returns demo data.

Quiz attempts and saved flashcard decks are persisted through their respective Spring Data MongoDB repositories.
