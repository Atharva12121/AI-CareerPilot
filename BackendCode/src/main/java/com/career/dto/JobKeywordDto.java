package com.career.dto;

public class JobKeywordDto {
    private String role;
    private String skills;
    private String experienceLevel;

    public JobKeywordDto(String role, String skills, String experienceLevel) {
        this.role = role;
        this.skills = skills;
        this.experienceLevel = experienceLevel;
    }
    public JobKeywordDto(String role, String skills) {
        this.role = role;
        this.skills = skills;
        
    }
    public JobKeywordDto(String role) {
        this.role = role;
       
        
    }

    public String getRole() { return role; }
    public String getSkills() { return skills; }
    public String getExperienceLevel() { return experienceLevel; }
}