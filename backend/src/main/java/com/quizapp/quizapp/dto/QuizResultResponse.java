package com.quizapp.quizapp.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuizResultResponse {

    private Long submissionId;
    private Long topicId;
    private String topicTitle;
    private int score;
    private int totalQuestions;
    private double percentage;
    private boolean passed;
    private LocalDateTime submittedAt;
    private List<QuestionResultDetail> details;
}
