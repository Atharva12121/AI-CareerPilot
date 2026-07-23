package com.career.dto;

public class FlaggedTestDto {
    private Long testId;
    private String targetRole;
    private String targetCompany;
    private String status;
    private String terminationReason;
    private String submittedAt;

    public FlaggedTestDto() {}

    public FlaggedTestDto(Long testId, String targetRole, String targetCompany,
                           String status, String terminationReason, String submittedAt) {
        this.testId = testId;
        this.targetRole = targetRole;
        this.targetCompany = targetCompany;
        this.status = status;
        this.terminationReason = terminationReason;
        this.submittedAt = submittedAt;
    }

    public Long getTestId() { return testId; }
    public String getTargetRole() { return targetRole; }
    public String getTargetCompany() { return targetCompany; }
    public String getStatus() { return status; }
    public String getTerminationReason() { return terminationReason; }
    public String getSubmittedAt() { return submittedAt; }
}