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

import com.quizapp.quizapp.dto.TopicRequest;
import com.quizapp.quizapp.dto.TopicResponse;
import com.quizapp.quizapp.service.TopicService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/topics")
@RequiredArgsConstructor
public class TopicController {

    private final TopicService topicService;

    // CREATE TOPIC
    @PostMapping("/add")
    public ResponseEntity<TopicResponse> addTopic(@RequestBody TopicRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(topicService.addTopic(request));
    }

    // GET ALL TOPICS
    @GetMapping("/all")
    public ResponseEntity<List<TopicResponse>> getAllTopics() {
        return ResponseEntity.ok(topicService.getAllTopics());
    }

    // GET TOPIC BY ID
    @GetMapping("/{id}")
    public ResponseEntity<TopicResponse> getTopicById(@PathVariable Long id) {
        return ResponseEntity.ok(topicService.getTopicResponseById(id));
    }

    // UPDATE TOPIC
    @PutMapping("/update/{id}")
    public ResponseEntity<TopicResponse> updateTopic(
            @PathVariable Long id,
            @RequestBody TopicRequest request) {
        return ResponseEntity.ok(topicService.updateTopic(id, request));
    }

    // DELETE TOPIC
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Map<String, String>> deleteTopic(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("message", topicService.deleteTopic(id)));
    }
}
