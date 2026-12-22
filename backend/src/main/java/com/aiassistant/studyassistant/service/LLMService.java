package com.aiassistant.studyassistant.service;

import com.aiassistant.studyassistant.dto.gemini.GeminiRequest;
import com.aiassistant.studyassistant.dto.gemini.GeminiResponse;
import com.aiassistant.studyassistant.dto.StudyAidsResponse;
import com.aiassistant.studyassistant.model.Flashcard;
import com.aiassistant.studyassistant.model.QuizQuestion;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Collections;
import java.util.List;

@Service
public class LLMService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api.url}")
    private String apiUrl;

    public LLMService(WebClient.Builder webClientBuilder, ObjectMapper objectMapper) {
        this.webClient = webClientBuilder.build();
        this.objectMapper = objectMapper;
    }

    // --- PUBLIC METHODS ---

    /**
     * Single API call that generates summary + quiz + flashcards together.
     * Uses only 1 Gemini request instead of 3, saving quota.
     */
    public StudyAidsResponse generateAllStudyAids(String text, String userApiKey) {
        if (userApiKey == null || userApiKey.isBlank()) {
            return new StudyAidsResponse(getMockSummary(text), getMockQuiz(), getMockFlashcards());
        }

        String prompt = """
                Analyze the text below and return a single JSON object with exactly these three keys:
                1. "summary": a string of 2-3 concise sentences summarizing the text.
                2. "quiz": a JSON array of exactly 5 multiple-choice questions. Each question object must have:
                   - "question": string
                   - "options": array of exactly 4 strings
                   - "correctAnswerIndex": integer (0-3)
                3. "flashcards": a JSON array of 5-7 key term-definition pairs. Each object must have:
                   - "term": string
                   - "definition": string

                Output valid JSON only. No markdown, no code blocks, no explanations.

                TEXT:
                """ + text;

        String rawJson = callGeminiApi(prompt, userApiKey).block();
        String cleanedJson = cleanResponse(rawJson);

        try {
            return objectMapper.readValue(cleanedJson, StudyAidsResponse.class);
        } catch (Exception e) {
            System.err.println("Error parsing combined study aids JSON: " + e.getMessage());
            System.err.println("Raw response was: " + cleanedJson);
            // Fall back to mock if parsing fails
            return new StudyAidsResponse(getMockSummary(text), getMockQuiz(), getMockFlashcards());
        }
    }

    public String generateSummary(String text, String userApiKey) {
        if (userApiKey == null || userApiKey.isBlank()) {
            return getMockSummary(text);
        }
        String prompt = "Summarize the following text in 2-3 concise sentences:\n\n" + text;
        String rawResponse = callGeminiApi(prompt, userApiKey).block();
        return cleanResponse(rawResponse);
    }

    public List<QuizQuestion> generateQuiz(String text, String userApiKey) {
        if (userApiKey == null || userApiKey.isBlank()) {
            return getMockQuiz();
        }
        String prompt = """
                Based on the text below, generate exactly 5 multiple-choice questions.
                The output MUST be a JSON array of objects, where each object has:
                "question" (string), "options" (array of 4 strings), and "correctAnswerIndex" (integer 0-3).
                Output JSON only, no explanations.
                """ + "\n\n" + text;

        String rawJson = callGeminiApi(prompt, userApiKey).block();
        String cleanedJson = cleanResponse(rawJson);
        try {
            return objectMapper.readValue(cleanedJson, new TypeReference<>() {});
        } catch (Exception e) {
            System.err.println("Error parsing quiz JSON: " + e.getMessage());
            return getMockQuiz();
        }
    }

    public List<Flashcard> generateFlashcards(String text, String userApiKey) {
        if (userApiKey == null || userApiKey.isBlank()) {
            return getMockFlashcards();
        }
        String prompt = """
                From the text below, generate 5-7 key term-definition pairs.
                Return a JSON array like:
                [{"term": "Term", "definition": "Definition"}].
                Output JSON only, no extra text.
                """ + "\n\n" + text;

        String rawJson = callGeminiApi(prompt, userApiKey).block();
        String cleanedJson = cleanResponse(rawJson);
        try {
            return objectMapper.readValue(cleanedJson, new TypeReference<>() {});
        } catch (Exception e) {
            System.err.println("Error parsing flashcard JSON: " + e.getMessage());
            return getMockFlashcards();
        }
    }

    // --- GEMINI API CALL ---

    private Mono<String> callGeminiApi(String prompt, String apiKey) {
        var requestBody = new GeminiRequest(
            List.of(new GeminiRequest.Content(
                List.of(new GeminiRequest.Part(prompt))
            ))
        );

        return webClient.post()
            .uri(apiUrl)
            .header("x-goog-api-key", apiKey)
            .bodyValue(requestBody)
            .retrieve()
            .onStatus(status -> status.value() == 429, response ->
                Mono.error(new RuntimeException("Gemini API rate limit reached. Please wait a minute and try again."))
            )
            .onStatus(status -> status.value() == 401 || status.value() == 403, response ->
                Mono.error(new RuntimeException("Gemini API key is invalid or unauthorized. Please check your key in Settings."))
            )
            .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response ->
                response.bodyToMono(String.class)
                    .flatMap(body -> Mono.error(new RuntimeException("Gemini API error: " + body)))
            )
            .bodyToMono(GeminiResponse.class)
            .map(response -> {
                if (response != null && response.candidates() != null && !response.candidates().isEmpty()) {
                    return response.candidates().get(0).content().parts().get(0).text();
                }
                return "";
            })
            .doOnError(error -> System.err.println("Exception calling Gemini API: " + error.getMessage()));
    }

    // --- DEMO MODE MOCK RESPONSES ---

    private String getMockSummary(String text) {
        return "[DEMO MODE] This is a mock summary of your text. " +
               "The content discusses: \"" + text.substring(0, Math.min(80, text.length())) + "...\". " +
               "Add your Gemini API key in Settings to get real AI-generated summaries.";
    }

    private List<QuizQuestion> getMockQuiz() {
        try {
            String mockJson = """
                [
                  {"question": "[DEMO] What is this app called?", "options": ["StudySpark", "StudyAI", "NoteGenius", "QuizBot"], "correctAnswerIndex": 0},
                  {"question": "[DEMO] What does the app generate from your notes?", "options": ["Images", "Summaries, Quizzes, Flashcards", "Videos", "Presentations"], "correctAnswerIndex": 1},
                  {"question": "[DEMO] Which database is used in this app?", "options": ["MySQL", "PostgreSQL", "MongoDB", "SQLite"], "correctAnswerIndex": 2},
                  {"question": "[DEMO] What AI service powers the real responses?", "options": ["OpenAI", "Claude", "Gemini", "LLaMA"], "correctAnswerIndex": 2},
                  {"question": "[DEMO] Where can you add your API key?", "options": ["Home page", "Register page", "Settings page", "Quiz page"], "correctAnswerIndex": 2}
                ]
                """;
            return objectMapper.readValue(mockJson, new TypeReference<>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private List<Flashcard> getMockFlashcards() {
        try {
            String mockJson = """
                [
                  {"term": "Demo Mode", "definition": "A preview mode that shows mock responses without a real API key. Add your Gemini key in Settings to get real results."},
                  {"term": "Gemini API", "definition": "Google's generative AI service that creates summaries, quizzes, and flashcards from your notes."},
                  {"term": "API Key", "definition": "A personal authentication token from Google AI Studio that lets you use the Gemini AI service."},
                  {"term": "Summary", "definition": "A 2-3 sentence overview of your uploaded notes, generated by AI."},
                  {"term": "Flashcard", "definition": "A term-definition pair used for active recall studying and memorization."}
                ]
                """;
            return objectMapper.readValue(mockJson, new TypeReference<>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    // --- HELPER ---

    private String cleanResponse(String response) {
        if (response == null) return "";
        return response.replace("```json", "").replace("```", "").trim();
    }
}
