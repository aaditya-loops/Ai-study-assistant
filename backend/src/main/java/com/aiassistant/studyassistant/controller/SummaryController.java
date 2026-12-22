package com.aiassistant.studyassistant.controller;

import com.aiassistant.studyassistant.dto.StudyAidsResponse;
import com.aiassistant.studyassistant.dto.SummaryRequest;
import com.aiassistant.studyassistant.service.LLMService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/summaries")
public class SummaryController {

    @Autowired
    private LLMService llmService;

    // Single-request endpoint — generates summary + quiz + flashcards in ONE Gemini call
    @PostMapping("/generate-all")
    public ResponseEntity<?> generateAll(
            @RequestBody SummaryRequest request,
            @RequestHeader(value = "X-Gemini-Key", required = false) String userApiKey) {
        try {
            StudyAidsResponse result = llmService.generateAllStudyAids(request.getText(), userApiKey);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(503).body(Map.of("error", e.getMessage()));
        }
    }

    // Keep old endpoint for backwards compatibility
    @PostMapping
    public ResponseEntity<Map<String, String>> getSummary(
            @RequestBody SummaryRequest request,
            @RequestHeader(value = "X-Gemini-Key", required = false) String userApiKey) {
        try {
            String summary = llmService.generateSummary(request.getText(), userApiKey);
            return ResponseEntity.ok(Map.of("summary", summary));
        } catch (Exception e) {
            return ResponseEntity.status(503).body(Map.of("error", e.getMessage()));
        }
    }
}
