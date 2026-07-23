package com.career.dto;

public class TestHistoryDto {
    private Long testId;
    private String track;
    private String targetRole;
    private String targetCompany;
    private String submittedAt; // ISO string, null if not completed
    private Double overallScore;
  
    
    public TestHistoryDto() {}

	public TestHistoryDto(Long testId, String track, String targetRole, String targetCompany,
                           String submittedAt, Double overallScore) {
        this.testId = testId;
        this.track = track;
        this.targetRole = targetRole;
        this.targetCompany = targetCompany;
        this.submittedAt = submittedAt;
        this.overallScore = overallScore;
    }

    public Long getTestId() { return testId; }
    public String getTrack() { return track; }
    public String getTargetRole() { return targetRole; }
    public String getTargetCompany() { return targetCompany; }
    public String getSubmittedAt() { return submittedAt; }
    public Double getOverallScore() { return overallScore; }
}