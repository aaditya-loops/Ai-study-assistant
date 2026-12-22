package com.aiassistant.studyassistant.dto;

import com.aiassistant.studyassistant.model.Flashcard;
import com.aiassistant.studyassistant.model.QuizQuestion;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudyAidsResponse {
    private String summary;
    private List<QuizQuestion> quiz;
    private List<Flashcard> flashcards;
}
