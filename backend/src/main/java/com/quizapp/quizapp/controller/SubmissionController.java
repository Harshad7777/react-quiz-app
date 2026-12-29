package com.quizapp.quizapp.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.quizapp.quizapp.dto.DashboardStatsResponse;
import com.quizapp.quizapp.dto.QuizResultResponse;
import com.quizapp.quizapp.dto.SubmissionSummaryResponse;
import com.quizapp.quizapp.dto.SubmitQuizRequest;
import com.quizapp.quizapp.service.SubmissionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/submissions")
@RequiredArgsConstructor
public class SubmissionController {

    private final SubmissionService submissionService;

    // SUBMIT QUIZ
    @PostMapping("/submit")
    public ResponseEntity<QuizResultResponse> submitQuiz(@RequestBody SubmitQuizRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(submissionService.submitQuiz(request));
    }

    // GET ALL SUBMISSIONS (Admin)
    @GetMapping("/all")
    public ResponseEntity<List<SubmissionSummaryResponse>> getAllSubmissions() {
        return ResponseEntity.ok(submissionService.getAllSubmissions());
    }

    // GET SUBMISSIONS FOR A SPECIFIC USER
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SubmissionSummaryResponse>> getUserSubmissions(@PathVariable Long userId) {
        return ResponseEntity.ok(submissionService.getSubmissionsByUser(userId));
    }

    // GET ADMIN DASHBOARD STATS
    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats() {
        return ResponseEntity.ok(submissionService.getDashboardStats());
    }
}
