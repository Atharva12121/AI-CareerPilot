package com.career.dto;

public class EvaluationDto {
    private Long testId;
    private Double overallScore;
    private String strengths;
    private String weaknesses;
    private String improvementAreas;
    private String overallFeedback;

    public EvaluationDto() {}

    public EvaluationDto(Long testId, Double overallScore, String strengths, String weaknesses,
                          String improvementAreas, String overallFeedback) {
        this.testId = testId;
        this.overallScore = overallScore;
        this.strengths = strengths;
        this.weaknesses = weaknesses;
        this.improvementAreas = improvementAreas;
        this.overallFeedback = overallFeedback;
    }

    public Long getTestId() { return testId; }
    public Double getOverallScore() { return overallScore; }
    public String getStrengths() { return strengths; }
    public String getWeaknesses() { return weaknesses; }
    public String getImprovementAreas() { return improvementAreas; }
    public String getOverallFeedback() { return overallFeedback; }
}