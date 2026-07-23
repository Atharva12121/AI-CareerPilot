package com.career.controller;

import com.career.dto.ResumeAnalysisResult;
import com.career.dto.SuggestionsResult;
import com.career.service.ResumeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/resume")
@CrossOrigin(origins = {"${frontend.url}", "http://localhost:5174","http://localhost:5173"})
public class ResumeController {

    @Autowired
    private ResumeService resumeService;

    	
    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> analyzeResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam("role") String role,
            @RequestParam("userId") Long userId) {

        ResponseEntity<?> invalid = validatePdf(file);
        if (invalid != null) return invalid;

        try {
            ResumeAnalysisResult analysis = resumeService.analyzeAndSave(file, role, userId);
            return ResponseEntity.ok(analysis);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to analyze resume: " + e.getMessage()));
        }
    }

    @PostMapping(value = "/save", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> saveResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam("userId") Long userId) {

        ResponseEntity<?> invalid = validatePdf(file);
        if (invalid != null) return invalid;

        try {
            resumeService.save(file, userId);
            return ResponseEntity.ok(Map.of("message", "Resume saved successfully."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to save resume: " + e.getMessage()));
        }
    }

    @GetMapping("/list")
    public ResponseEntity<?> listResumes(@RequestParam("userId") Long userId) {
        return ResponseEntity.ok(resumeService.getAllByUserId(userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteResume(
            @PathVariable Long id,
            @RequestParam("userId") Long userId) {

    	boolean deleted = resumeService.deleteById(id, userId);
        if (!deleted) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Resume not found."));
        }
        return ResponseEntity.ok(Map.of("message", "Resume deleted."));
    }

    @PostMapping("/{id}/analyze")
    public ResponseEntity<?> analyzeSavedResume(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        try {
            Long userId = Long.valueOf(body.get("userId"));
            String role = body.get("role");
            ResumeAnalysisResult analysis = resumeService.analyzeById(id, userId, role);
            return ResponseEntity.ok(analysis);
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to analyze resume: " + e.getMessage()));
        }
    }

    @PostMapping(value = "/suggestions", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> getSuggestions(
            @RequestParam("file") MultipartFile file,
            @RequestParam("role") String role,
            @RequestParam("userId") Long userId) {

        ResponseEntity<?> invalid = validatePdf(file);
        if (invalid != null) return invalid;

        try {
            SuggestionsResult suggestions = resumeService.suggestionsForFile(file, role, userId);
            return ResponseEntity.ok(suggestions);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to generate suggestions: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/suggestions")
    public ResponseEntity<?> getSuggestionsById(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        try {
            Long userId = Long.valueOf(body.get("userId"));
            String role = body.get("role");
            SuggestionsResult suggestions = resumeService.suggestionsById(id, userId, role);
            return ResponseEntity.ok(suggestions);
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to generate suggestions: " + e.getMessage()));
        }
    }

    private ResponseEntity<?> validatePdf(MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "No file uploaded."));
        }
        if (file.getSize() > 2 * 1024 * 1024) {
            return ResponseEntity.badRequest().body(Map.of("message", "File exceeds 2MB limit."));
        }
        if (!MediaType.APPLICATION_PDF_VALUE.equals(file.getContentType())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Only PDF files are supported."));
        }
        return null;
    }
}
