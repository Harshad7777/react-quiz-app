package com.quizapp.quizapp.dto;

import lombok.Data;

@Data
public class QuestionRequest {

    private Long topicId;
    private String questionText;
    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;
    private String correctOption;
}
