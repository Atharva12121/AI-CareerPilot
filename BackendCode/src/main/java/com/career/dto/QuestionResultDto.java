package com.career.dto;

public class QuestionResultDto {
    private Long questionId;
    private String type;
    private String questionText;
    private String userAnswer;
    private String correctAnswer;
    private Boolean correct;
    private String explanation;
    private String interviewTip;

    public QuestionResultDto() {}

    public QuestionResultDto(Long questionId, String type, String questionText, String userAnswer,
                              String correctAnswer, Boolean correct, String explanation, String interviewTip) {
        this.questionId = questionId;
        this.type = type;
        this.questionText = questionText;
        this.userAnswer = userAnswer;
        this.correctAnswer = correctAnswer;
        this.correct = correct;
        this.explanation = explanation;
        this.interviewTip = interviewTip;
    }

    public Long getQuestionId() { return questionId; }
    public String getType() { return type; }
    public String getQuestionText() { return questionText; }
    public String getUserAnswer() { return userAnswer; }
    public String getCorrectAnswer() { return correctAnswer; }
    public Boolean getCorrect() { return correct; }
    public String getExplanation() { return explanation; }
    public String getInterviewTip() { return interviewTip; }
}