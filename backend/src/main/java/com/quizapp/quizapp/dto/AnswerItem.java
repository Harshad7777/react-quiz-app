package com.quizapp.quizapp.dto;

import lombok.Data;

@Data
public class AnswerItem {

    private Long questionId;
    private String selectedOption;
}
