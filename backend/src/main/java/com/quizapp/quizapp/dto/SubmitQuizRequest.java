package com.quizapp.quizapp.dto;

import java.util.List;

import lombok.Data;

@Data
public class SubmitQuizRequest {

    private Long userId;
    private Long topicId;
    private List<AnswerItem> answers;
}
