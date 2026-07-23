package com.career.dto;

import java.time.LocalDateTime;

public class ResumeSummary {

    private Long id;
    private String fileName;
    private LocalDateTime uploadedAt;

    public ResumeSummary(Long id, String fileName, LocalDateTime uploadedAt) {
        this.id = id;
        this.fileName = fileName;
        this.uploadedAt = uploadedAt;
    }

    public Long getId() { return id; }
    public String getFileName() { return fileName; }
    public LocalDateTime getUploadedAt() { return uploadedAt; }
}