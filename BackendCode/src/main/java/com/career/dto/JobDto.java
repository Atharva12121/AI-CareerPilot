package com.career.dto;

public class JobDto {
    private String role;
    private String company;
    private String location;
    private String url;
    private String type;        // "full_time" | "contract" | "other"
    private String description; // used for client-side experience heuristics
    private String postedDate;

    public JobDto() {}
    public JobDto(String role, String company, String location, String url,
                  String type, String description, String postedDate) {
        this.role = role;
        this.company = company;
        this.location = location;
        this.url = url;
        this.type = type;
        this.description = description;
        this.postedDate = postedDate;
    }
    

    public String getRole() { return role; }
    public String getCompany() { return company; }
    public String getLocation() { return location; }
    public String getUrl() { return url; }
    public String getType() { return type; }
    public String getDescription() { return description; }
    public String getPostedDate() { return postedDate; }
}