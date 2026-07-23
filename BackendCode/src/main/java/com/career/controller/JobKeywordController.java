package com.career.controller;

import com.career.dto.JobKeywordDto;
import com.career.service.JobKeywordService;
import com.career.service.PdfExtractionService;
import com.career.service.ResumeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/jobs/keywords")
@CrossOrigin(origins = {"${frontend.url}", "http://localhost:5174","http://localhost:5173"})
public class JobKeywordController {

    @Autowired private JobKeywordService jobKeywordService;
    @Autowired private PdfExtractionService pdfExtractionService;
    @Autowired private ResumeService resumeService;

    // Case 1: brand-new upload, not saved to account
    @PostMapping("/upload")
    public ResponseEntity<?> fromUpload(@RequestParam("file") MultipartFile file) {
        try {
            String text = pdfExtractionService.extractText(file.getBytes());
            if (text == null || text.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message",
                        "Could not extract text from this PDF. Please upload a text-based PDF, not scanned/image."));
            }
            JobKeywordDto keywords = jobKeywordService.extractKeywords(text);
            return ResponseEntity.ok(keywords);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Could not analyze resume. Please try again."));
        }
    }

    // Case 2: existing saved resume, scoped to the logged-in user
    @GetMapping("/from-saved/{resumeId}")
    public ResponseEntity<?> fromSaved(@PathVariable Long resumeId, @RequestParam Long userId) {
        try {
            String text = resumeService.getExtractedTextById(resumeId, userId);
            JobKeywordDto keywords = jobKeywordService.extractKeywords(text);
            return ResponseEntity.ok(keywords);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Could not analyze saved resume. Please try again."));
        }
    }
}