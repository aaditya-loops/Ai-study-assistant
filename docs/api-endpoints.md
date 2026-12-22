# API Endpoints

**Base URL:** `http://localhost:8080/api`

Except for registration and login, endpoints are protected by JWT authentication. Send the token as `Authorization: Bearer <token>`. AI-generation endpoints accept an optional `X-Gemini-Key` header; if it is absent, the backend returns demo content.

## Authentication

### `POST /auth/register`

Request body:

```json
{ "username": "student", "email": "student@example.com", "password": "choose-a-password" }
```

### `POST /auth/login`

Request body:

```json
{ "username": "student", "password": "choose-a-password" }
```

Successful login returns a JWT token.

## Generate study aids

### `POST /summaries/generate-all`

Main UI workflow. The frontend sends extracted or pasted note text:

```json
{ "text": "Text extracted from the student's notes..." }
```

The response contains `summary`, `quiz`, and `flashcards` fields. The combined generation method makes one Gemini request when a user key is supplied.

### `POST /summaries`

Compatibility endpoint that returns a JSON object containing a `summary` field.

### `POST /quizzes` and `POST /flashcards`

Each accepts `{ "text": "..." }` and returns a list of generated questions or flashcards.

## Quiz history

| Method | Route | Description |
|---|---|---|
| `POST` | `/quizzes/save` | Save a quiz attempt |
| `GET` | `/quizzes/history` | List the signed-in user's attempts |
| `DELETE` | `/quizzes/{attemptId}` | Delete an attempt belonging to the signed-in user |

## Flashcard decks

| Method | Route | Description |
|---|---|---|
| `POST` | `/flashcards/decks` | Save a deck |
| `GET` | `/flashcards/decks` | List the signed-in user's decks |
| `DELETE` | `/flashcards/decks/{deckId}` | Delete a deck belonging to the signed-in user |
| `DELETE` | `/flashcards/decks/{deckId}/cards?term={term}` | Delete a card from a deck |

## User profile

| Method | Route | Description |
|---|---|---|
| `GET` | `/users/profile` | Return the signed-in user's profile |
| `PUT` | `/users/profile` | Update the signed-in user's email |

Profile responses contain the user ID, username, and email; the password hash is not returned.

## File input

The current frontend reads `.txt` files with the browser File API and extracts selectable PDF text with PDF.js. It then sends the resulting text to `/summaries/generate-all`; it does not upload the original file to a backend file-storage endpoint.
