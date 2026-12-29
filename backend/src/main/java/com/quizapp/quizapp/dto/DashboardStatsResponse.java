package com.quizapp.quizapp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {

    private long totalTopics;
    private long totalQuestions;
    private long totalUsers;
    private long totalSubmissions;
    private double averagePercentage;
}
