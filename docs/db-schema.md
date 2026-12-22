# MongoDB Data Model

**Default database:** `studyAssistantDB`

The backend currently persists three document types. Spring Data MongoDB maps them to the collections below.

## `users`

Defined by `model/User.java`. Stores the username, email, and BCrypt-encoded password used by Spring Security. The profile API uses a response DTO that excludes the password hash.

## `quizAttempts`

Defined by `model/QuizAttempt.java`. Stores the user ID, quiz title, attempt timestamp, and the questions with their options, correct-answer index, and user-answer index.

## `flashcardDecks`

Defined by `model/FlashcardDeck.java`. Stores the user ID, deck title, creation timestamp, and an embedded list of flashcards. Each embedded card contains a term and definition.

The exact MongoDB URI can be configured with the `MONGODB_URI` environment variable.
