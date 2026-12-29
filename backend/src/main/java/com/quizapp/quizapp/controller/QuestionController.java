package com.quizapp.quizapp.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.quizapp.quizapp.dto.QuestionRequest;
import com.quizapp.quizapp.dto.QuestionResponse;
import com.quizapp.quizapp.dto.QuizQuestionResponse;
import com.quizapp.quizapp.service.QuestionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/questions")
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    // ADD QUESTION (Admin)
    @PostMapping("/add")
    public ResponseEntity<QuestionResponse> addQuestion(@RequestBody QuestionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(questionService.addQuestion(request));
    }

    // GET QUESTIONS FOR ADMIN (with correctOption)
    @GetMapping("/topic/{topicId}")
    public ResponseEntity<List<QuestionResponse>> getQuestionsByTopic(@PathVariable Long topicId) {
        return ResponseEntity.ok(questionService.getQuestionsByTopicForAdmin(topicId));
    }

    // GET QUESTIONS FOR STUDENT QUIZ (without correctOption)
    @GetMapping("/topic/{topicId}/quiz")
    public ResponseEntity<List<QuizQuestionResponse>> getQuestionsForQuiz(@PathVariable Long topicId) {
        return ResponseEntity.ok(questionService.getQuestionsForQuiz(topicId));
    }

    // UPDATE QUESTION (Admin)
    @PutMapping("/update/{id}")
    public ResponseEntity<QuestionResponse> updateQuestion(
            @PathVariable Long id,
            @RequestBody QuestionRequest request) {
        return ResponseEntity.ok(questionService.updateQuestion(id, request));
    }

    // DELETE QUESTION (Admin)
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Map<String, String>> deleteQuestion(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("message", questionService.deleteQuestion(id)));
    }
}
