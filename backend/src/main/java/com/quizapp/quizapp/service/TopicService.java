package com.quizapp.quizapp.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.quizapp.quizapp.dto.TopicRequest;
import com.quizapp.quizapp.dto.TopicResponse;
import com.quizapp.quizapp.entity.TopicEntity;
import com.quizapp.quizapp.repository.QuestionRepository;
import com.quizapp.quizapp.repository.QuizSubmissionRepository;
import com.quizapp.quizapp.repository.TopicRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TopicService {

    private final TopicRepository topicRepository;
    private final QuestionRepository questionRepository;
    private final QuizSubmissionRepository submissionRepository;

    // CREATE TOPIC
    public TopicResponse addTopic(TopicRequest request) {
        validateTopic(request);

        TopicEntity topic = new TopicEntity();
        topic.setTitle(request.getTitle().trim());
        topic.setDescription(request.getDescription().trim());

        TopicEntity saved = topicRepository.save(topic);
        return toResponse(saved);
    }

    // GET ALL TOPICS (includes question count for each topic)
    public List<TopicResponse> getAllTopics() {
        return topicRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET TOPIC ENTITY BY ID (used internally by other services)
    public TopicEntity getTopicById(Long id) {
        return topicRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Topic not found"));
    }

    // GET TOPIC RESPONSE BY ID
    public TopicResponse getTopicResponseById(Long id) {
        return toResponse(getTopicById(id));
    }

    // UPDATE TOPIC
    public TopicResponse updateTopic(Long id, TopicRequest request) {
        validateTopic(request);

        TopicEntity topic = getTopicById(id);
        topic.setTitle(request.getTitle().trim());
        topic.setDescription(request.getDescription().trim());

        return toResponse(topicRepository.save(topic));
    }

    // DELETE TOPIC (also cleans up its submissions and questions)
    @Transactional
    public String deleteTopic(Long id) {
        TopicEntity topic = getTopicById(id);
        submissionRepository.deleteByTopicId(id);
        questionRepository.deleteByTopicId(id);
        topicRepository.delete(topic);
        return "Topic deleted successfully";
    }

    private void validateTopic(TopicRequest request) {
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Topic title is required");
        }
        if (request.getDescription() == null || request.getDescription().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Topic description is required");
        }
    }

    private TopicResponse toResponse(TopicEntity topic) {
        long count = questionRepository.countByTopicId(topic.getId());
        return new TopicResponse(
                topic.getId(),
                topic.getTitle(),
                topic.getDescription(),
                topic.getCreatedAt(),
                count
        );
    }
}
