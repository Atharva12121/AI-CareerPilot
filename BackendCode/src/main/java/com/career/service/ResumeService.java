package com.career.service;

import com.career.dto.ResumeAnalysisResult;
import com.career.dto.SuggestionsResult;
import com.career.model.Resume;
import com.career.model.User;
import com.career.repository.ResumeRepository;
import com.career.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
public class ResumeService {

    @Autowired private PdfExtractionService pdfExtractionService;
    @Autowired private LlmService llmService;
    @Autowired private ResumeRepository resumeRepository;
    @Autowired private UserRepository userRepository;

    public Resume save(MultipartFile file, Long userId) throws IOException {
        User user = getUser(userId);
        byte[] fileBytes = file.getBytes();

        Resume resume = new Resume();
        resume.setFileName(file.getOriginalFilename());
        resume.setFileData(fileBytes);
        resume.setUploadedAt(LocalDateTime.now());
        resume.setUser(user);

        return resumeRepository.save(resume);
    }

    public ResumeAnalysisResult analyzeAndSave(MultipartFile file, String role, Long userId) throws IOException {
        User user = getUser(userId);
        byte[] fileBytes = file.getBytes();

        Resume resume = new Resume();
        resume.setFileName(file.getOriginalFilename());
        resume.setFileData(fileBytes);
        resume.setUploadedAt(LocalDateTime.now());
        resume.setUser(user);

        resumeRepository.save(resume);

        String extractedText = pdfExtractionService.extractText(fileBytes);

        if (extractedText == null || extractedText.trim().isEmpty()) {
            throw new IOException("Could not extract text from this PDF. Please upload a text-based PDF, not a scanned/image PDF.");
        }

        return llmService.analyzeResume(extractedText, role);
    }

    public ResumeAnalysisResult analyzeById(Long id, Long userId, String role) throws IOException {
        String text = readStoredResumeText(id, userId);
        if (text == null || text.trim().isEmpty()) {
            throw new IOException("Could not extract text from this resume. It may be a scanned/image PDF — please re-upload a text-based PDF.");
        }
        return llmService.analyzeResume(text, role);
    }

    public SuggestionsResult suggestionsForFile(MultipartFile file, String role, Long userId) throws IOException {
        String extractedText = pdfExtractionService.extractText(file.getBytes());
        return llmService.getSuggestions(extractedText, role);
    }

    public SuggestionsResult suggestionsById(Long id, Long userId, String role) throws IOException {
        String text = readStoredResumeText(id, userId);
        if (text == null || text.trim().isEmpty()) {
            throw new IOException("Could not extract text from this resume. It may be a scanned/image PDF — please re-upload a text-based PDF.");
        }
        return llmService.getSuggestions(text, role);
    }

    private String readStoredResumeText(Long id, Long userId) throws IOException {
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new NoSuchElementException("Resume not found for this user: " + id));

        byte[] fileBytes = resume.getFileData();
        if (fileBytes == null || fileBytes.length == 0) {
            throw new IOException("This resume has no stored file and can't be re-analyzed. Please re-upload it.");
        }

        return pdfExtractionService.extractText(fileBytes);
    }

    // Used by JobKeywordController / MockTestService for role/skill extraction
    public String getExtractedTextById(Long id, Long userId) throws IOException {
        return readStoredResumeText(id, userId);
    }

    public List<com.career.dto.ResumeSummary> getAllByUserId(Long userId) {
        return resumeRepository.findByUserIdOrderByUploadedAtDesc(userId).stream()
                .map(r -> new com.career.dto.ResumeSummary(r.getId(), r.getFileName(), r.getUploadedAt()))
                .collect(Collectors.toList());
    }

    public boolean deleteById(Long id, Long userId) {
        return resumeRepository.findByIdAndUserId(id, userId).map(resume -> {
            resumeRepository.delete(resume);
            return true;
        }).orElse(false);
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("User not found: " + userId));
    }
}