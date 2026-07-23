package com.career.dto;

import java.util.List;

public class TestResultsResponse {
    private EvaluationDto evaluation;
    private String targetRole;
    private String targetCompany;
    private List<QuestionResultDto> questions;
    private String status;
    private String terminationReason;

    public TestResultsResponse() {}

    public TestResultsResponse(EvaluationDto evaluation, String targetRole, String targetCompany,
                                List<QuestionResultDto> questions, String status, String terminationReason) {
        this.evaluation = evaluation;
        this.targetRole = targetRole;
        this.targetCompany = targetCompany;
        this.questions = questions;
        this.status = status;
        this.terminationReason = terminationReason;
    }

    public TestResultsResponse(EvaluationDto evaluation, String targetRole, String targetCompany,
                                List<QuestionResultDto> questions) {
        this.evaluation = evaluation;
        this.targetRole = targetRole;
        this.targetCompany = targetCompany;
        this.questions = questions;
    }

    public EvaluationDto getEvaluation() { return evaluation; }
    public String getTargetRole() { return targetRole; }
    public String getTargetCompany() { return targetCompany; }
    public List<QuestionResultDto> getQuestions() { return questions; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getTerminationReason() { return terminationReason; }
    public void setTerminationReason(String terminationReason) { this.terminationReason = terminationReason; }
}