package com.quizapp.quizapp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.quizapp.quizapp.entity.Question;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    List<Question> findByTopicIdOrderByIdAsc(Long topicId);

    long countByTopicId(Long topicId);

    void deleteByTopicId(Long topicId);
}
