package com.career.dto;

import java.util.List;

public class QuestionDto {
    private Long id;
    private String type;
    private String questionText;
    private List<String> options; // null for non-MCQ
    private Integer orderIndex;

    public QuestionDto() {}

    public QuestionDto(Long id, String type, String questionText, List<String> options, Integer orderIndex) {
        this.id = id;
        this.type = type;
        this.questionText = questionText;
        this.options = options;
        this.orderIndex = orderIndex;
    }

    public Long getId() { return id; }
    public String getType() { return type; }
    public String getQuestionText() { return questionText; }
    public List<String> getOptions() { return options; }
    public Integer getOrderIndex() { return orderIndex; }
}