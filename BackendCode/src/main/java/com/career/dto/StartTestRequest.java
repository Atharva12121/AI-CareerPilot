package com.career.dto;

public class StartTestRequest {
    private Long userId;
    private String track; // "PERSONAL_DEVELOPMENT" | "COMPANY_SPECIFIC"
    private String company;   // required only for COMPANY_SPECIFIC
    private String role;
    private String experienceLevel;
    private Integer questionCount; // default handled server-side if null
    private Integer durationMinutes;
    private Long resumeId;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getTrack() { return track; }
    public void setTrack(String track) { this.track = track; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getExperienceLevel() { return experienceLevel; }
    public void setExperienceLevel(String experienceLevel) { this.experienceLevel = experienceLevel; }
    public Integer getQuestionCount() { return questionCount; }
    public void setQuestionCount(Integer questionCount) { this.questionCount = questionCount; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    
    public Long getResumeId() { return resumeId; }
    public void setResumeId(Long resumeId) { this.resumeId = resumeId; }
}