# Gemini Request Flow

1. A student pastes text or selects a `.txt` / `.pdf` file in the React frontend.
2. Text files are read with the browser File API. Selectable PDF text is extracted in the browser with PDF.js.
3. The frontend sends the extracted text to `POST /api/summaries/generate-all`. If the student saved a Gemini key, the request includes `X-Gemini-Key`.
4. `LLMService.generateAllStudyAids` builds one prompt requesting a summary, five multiple-choice questions, and five to seven term/definition flashcards.
5. The backend calls the configured Gemini `generateContent` URL and sends the key in the `x-goog-api-key` HTTP header.
6. The response is parsed into the `StudyAidsResponse` DTO and returned to the frontend. If no key is supplied, demo responses are returned.

The frontend currently stores the user-provided API key in browser `localStorage`. It is sent to the StudySpark backend for AI-generation requests, so it is not accurate to describe the key as being sent only directly from the browser to Google. Use this feature only with a trusted application deployment and device.
