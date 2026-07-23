package com.career.dto;

public class JobSearchHistoryDto {
    private String role;
    private String skills;
    private String location;
    private String maxDaysOld;
    private String label;
    private long savedAtEpochMillis;

    public JobSearchHistoryDto() {}

    public JobSearchHistoryDto(String role, String skills, String location, String maxDaysOld,
                                String label, long savedAtEpochMillis) {
        this.role = role;
        this.skills = skills;
        this.location = location;
        this.maxDaysOld = maxDaysOld;
        this.label = label;
        this.savedAtEpochMillis = savedAtEpochMillis;
    }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getMaxDaysOld() { return maxDaysOld; }
    public void setMaxDaysOld(String maxDaysOld) { this.maxDaysOld = maxDaysOld; }

    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }

    public long getSavedAtEpochMillis() { return savedAtEpochMillis; }
    public void setSavedAtEpochMillis(long savedAtEpochMillis) { this.savedAtEpochMillis = savedAtEpochMillis; }
}