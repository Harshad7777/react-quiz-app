package com.quizapp.quizapp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.quizapp.quizapp.entity.QuizSubmission;

public interface QuizSubmissionRepository extends JpaRepository<QuizSubmission, Long> {

    List<QuizSubmission> findAllByOrderBySubmittedAtDesc();

    List<QuizSubmission> findByUserIdOrderBySubmittedAtDesc(Long userId);

    void deleteByTopicId(Long topicId);

    @Query("SELECT AVG(s.percentage) FROM QuizSubmission s")
    Double findAveragePercentage();
}
