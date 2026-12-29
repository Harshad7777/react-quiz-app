package com.quizapp.quizapp.service;

import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.quizapp.quizapp.dto.QuestionRequest;
import com.quizapp.quizapp.dto.QuestionResponse;
import com.quizapp.quizapp.dto.QuizQuestionResponse;
import com.quizapp.quizapp.entity.Question;
import com.quizapp.quizapp.entity.TopicEntity;
import com.quizapp.quizapp.repository.QuestionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private static final Set<String> VALID_OPTIONS = Set.of("A", "B", "C", "D");

    private final QuestionRepository questionRepository;
    private final TopicService topicService;

    // ADD QUESTION (Admin)
    public QuestionResponse addQuestion(QuestionRequest request) {
        validateQuestion(request);
        TopicEntity topic = topicService.getTopicById(request.getTopicId());

        Question question = new Question();
        applyFields(question, request, topic);

        return toAdminResponse(questionRepository.save(question));
    }

    // GET QUESTIONS FOR ADMIN (includes correctOption)
    public List<QuestionResponse> getQuestionsByTopicForAdmin(Long topicId) {
        topicService.getTopicById(topicId);
        return questionRepository.findByTopicIdOrderByIdAsc(topicId)
                .stream()
                .map(this::toAdminResponse)
                .toList();
    }

    // GET QUESTIONS FOR QUIZ (hides correctOption so students cannot cheat)
    public List<QuizQuestionResponse> getQuestionsForQuiz(Long topicId) {
        topicService.getTopicById(topicId);
        return questionRepository.findByTopicIdOrderByIdAsc(topicId)
                .stream()
                .map(q -> new QuizQuestionResponse(
                        q.getId(),
                        q.getQuestionText(),
                        q.getOptionA(),
                        q.getOptionB(),
                        q.getOptionC(),
                        q.getOptionD()
                ))
                .toList();
    }

    // UPDATE QUESTION (Admin)
    public QuestionResponse updateQuestion(Long id, QuestionRequest request) {
        validateQuestion(request);
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));

        TopicEntity topic = topicService.getTopicById(request.getTopicId());
        applyFields(question, request, topic);

        return toAdminResponse(questionRepository.save(question));
    }

    // DELETE QUESTION (Admin)
    public String deleteQuestion(Long id) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));
        questionRepository.delete(question);
        return "Question deleted successfully";
    }

    private void validateQuestion(QuestionRequest request) {
        if (request.getTopicId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Topic is required");
        }
        if (isBlank(request.getQuestionText())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question text is required");
        }
        if (isBlank(request.getOptionA()) || isBlank(request.getOptionB())
                || isBlank(request.getOptionC()) || isBlank(request.getOptionD())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "All 4 options are required");
        }
        String correct = request.getCorrectOption() == null ? "" : request.getCorrectOption().trim().toUpperCase();
        if (!VALID_OPTIONS.contains(correct)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Correct option must be A, B, C, or D");
        }
    }

    private void applyFields(Question question, QuestionRequest request, TopicEntity topic) {
        question.setTopic(topic);
        question.setQuestionText(request.getQuestionText().trim());
        question.setOptionA(request.getOptionA().trim());
        question.setOptionB(request.getOptionB().trim());
        question.setOptionC(request.getOptionC().trim());
        question.setOptionD(request.getOptionD().trim());
        question.setCorrectOption(request.getCorrectOption().trim().toUpperCase());
    }

    private QuestionResponse toAdminResponse(Question q) {
        return new QuestionResponse(
                q.getId(),
                q.getTopic().getId(),
                q.getTopic().getTitle(),
                q.getQuestionText(),
                q.getOptionA(),
                q.getOptionB(),
                q.getOptionC(),
                q.getOptionD(),
                q.getCorrectOption()
        );
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
