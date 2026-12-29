package com.quizapp.quizapp.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubmissionSummaryResponse {

    private Long id;
    private Long userId;
    private String userName;
    private String userEmail;
    private Long topicId;
    private String topicTitle;
    private int score;
    private int totalQuestions;
    private double percentage;
    private boolean passed;
    private LocalDateTime submittedAt;
}
