package com.career.controller;

import com.career.dto.CachedJobResult;
import com.career.dto.JobDto;
import com.career.service.JobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = {
        "${frontend.url}",
        "http://localhost:5174",
        "http://localhost:5173"
})
public class JobController {

    @Autowired
    private JobService jobService;

    @GetMapping("/search")
    public ResponseEntity<?> searchJobs(
            @RequestParam String role,
            @RequestParam String skills,
            @RequestParam String location,
            @RequestParam(required = false) List<String> jobTypes,
            @RequestParam(defaultValue = "25") int maxResults,
            @RequestParam(defaultValue = "7") int maxDaysOld,
            @RequestParam(required = false) Long userId
    ) {
        try {
            CachedJobResult result = jobService.searchJobs(role, skills, location, jobTypes, maxResults, maxDaysOld, userId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(java.util.Map.of("message", "Job search failed. Please try again."));
        }
    }

    @GetMapping("/recent")
    public ResponseEntity<?> getRecentSearches(@RequestParam(required = false) Long userId) {
        return ResponseEntity.ok(jobService.getRecentSearches(userId));
    }
}