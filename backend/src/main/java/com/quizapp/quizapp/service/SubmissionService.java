package com.quizapp.quizapp.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.quizapp.quizapp.dto.AnswerItem;
import com.quizapp.quizapp.dto.DashboardStatsResponse;
import com.quizapp.quizapp.dto.QuestionResultDetail;
import com.quizapp.quizapp.dto.QuizResultResponse;
import com.quizapp.quizapp.dto.SubmissionSummaryResponse;
import com.quizapp.quizapp.dto.SubmitQuizRequest;
import com.quizapp.quizapp.entity.Question;
import com.quizapp.quizapp.entity.QuizSubmission;
import com.quizapp.quizapp.entity.TopicEntity;
import com.quizapp.quizapp.entity.User;
import com.quizapp.quizapp.repository.QuestionRepository;
import com.quizapp.quizapp.repository.QuizSubmissionRepository;
import com.quizapp.quizapp.repository.TopicRepository;
import com.quizapp.quizapp.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SubmissionService {

    private static final double PASS_PERCENTAGE = 60.0;

    private final QuizSubmissionRepository submissionRepository;
    private final QuestionRepository questionRepository;
    private final TopicRepository topicRepository;
    private final UserRepository userRepository;

    // SUBMIT QUIZ — grades strictly on the backend and saves the submission
    @Transactional
    public QuizResultResponse submitQuiz(SubmitQuizRequest request) {
        if (request.getUserId() == null || request.getTopicId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User ID and Topic ID are required");
        }

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        TopicEntity topic = topicRepository.findById(request.getTopicId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Topic not found"));

        List<Question> questions = questionRepository.findByTopicIdOrderByIdAsc(topic.getId());
        if (questions.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This topic has no questions yet");
        }

        // Put submitted answers into a Map for fast O(1) lookup by questionId
        Map<Long, String> selectedByQuestionId = new HashMap<>();
        if (request.getAnswers() != null) {
            for (AnswerItem item : request.getAnswers()) {
                if (item.getQuestionId() != null && item.getSelectedOption() != null) {
                    selectedByQuestionId.put(
                            item.getQuestionId(),
                            item.getSelectedOption().trim().toUpperCase()
                    );
                }
            }
        }

        int score = 0;
        List<QuestionResultDetail> details = new ArrayList<>();

        for (Question q : questions) {
            String selected = selectedByQuestionId.getOrDefault(q.getId(), "");
            boolean isCorrect = q.getCorrectOption().equalsIgnoreCase(selected);
            if (isCorrect) {
                score++;
            }

            details.add(new QuestionResultDetail(
                    q.getId(),
                    q.getQuestionText(),
                    q.getOptionA(),
                    q.getOptionB(),
                    q.getOptionC(),
                    q.getOptionD(),
                    selected.isEmpty() ? null : selected,
                    q.getCorrectOption(),
                    isCorrect
            ));
        }

        int total = questions.size();
        double percentage = Math.round(((score * 100.0) / total) * 10.0) / 10.0;

        QuizSubmission submission = new QuizSubmission();
        submission.setUser(user);
        submission.setTopic(topic);
        submission.setScore(score);
        submission.setTotalQuestions(total);
        submission.setPercentage(percentage);

        QuizSubmission saved = submissionRepository.save(submission);

        return new QuizResultResponse(
                saved.getId(),
                topic.getId(),
                topic.getTitle(),
                score,
                total,
                percentage,
                percentage >= PASS_PERCENTAGE,
                saved.getSubmittedAt(),
                details
        );
    }

    // GET ALL SUBMISSIONS (Admin)
    @Transactional(readOnly = true)
    public List<SubmissionSummaryResponse> getAllSubmissions() {
        return submissionRepository.findAllByOrderBySubmittedAtDesc()
                .stream()
                .map(this::toSummary)
                .toList();
    }

    // GET SUBMISSIONS BY USER (Student history)
    @Transactional(readOnly = true)
    public List<SubmissionSummaryResponse> getSubmissionsByUser(Long userId) {
        return submissionRepository.findByUserIdOrderBySubmittedAtDesc(userId)
                .stream()
                .map(this::toSummary)
                .toList();
    }

    // GET DASHBOARD STATS (Admin)
    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        long totalTopics = topicRepository.count();
        long totalQuestions = questionRepository.count();
        long totalUsers = userRepository.count();
        long totalSubmissions = submissionRepository.count();
        Double avg = submissionRepository.findAveragePercentage();
        double roundedAvg = avg == null ? 0.0 : Math.round(avg * 10.0) / 10.0;

        return new DashboardStatsResponse(
                totalTopics,
                totalQuestions,
                totalUsers,
                totalSubmissions,
                roundedAvg
        );
    }

    private SubmissionSummaryResponse toSummary(QuizSubmission s) {
        return new SubmissionSummaryResponse(
                s.getId(),
                s.getUser().getId(),
                s.getUser().getName(),
                s.getUser().getEmail(),
                s.getTopic().getId(),
                s.getTopic().getTitle(),
                s.getScore(),
                s.getTotalQuestions(),
                s.getPercentage(),
                s.getPercentage() >= PASS_PERCENTAGE,
                s.getSubmittedAt()
        );
    }
}
