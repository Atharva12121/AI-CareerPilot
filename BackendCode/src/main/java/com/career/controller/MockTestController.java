package com.career.controller;

import com.career.dto.*;
import com.career.model.Evaluation;
import com.career.model.MockTest;
import com.career.repository.EvaluationRepository;
import com.career.service.MockTestService;
import com.career.service.TestStatsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.career.dto.ViolationResponse;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/mocktest")
@CrossOrigin(origins = {"${frontend.url}", "http://localhost:5174","http://localhost:5173"})
public class MockTestController {

    @Autowired private MockTestService mockTestService;
    @Autowired private TestStatsService testStatsService;
    @Autowired private EvaluationRepository evaluationRepository;
    
    @PostMapping("/start")
    public ResponseEntity<?> startTest(@RequestBody StartTestRequest request) {
        try {
            MockTest test = mockTestService.startTest(request);
            List<QuestionDto> questions = mockTestService.getQuestions(test.getId());
            return ResponseEntity.ok(Map.of(
                    "testId", test.getId(),
                    "duration", test.getDuration(),
                    "totalQuestions", test.getTotalQuestions(),
                    "startedAt", test.getStartedAt().toString(),
                    "questions", questions
            ));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Could not start test: " + e.getMessage()));
        }
    }

    @GetMapping("/active")
    public ResponseEntity<?> getActiveTest(@RequestParam Long userId) {
        return mockTestService.getActiveTest(userId)
                .map(test -> {
                    List<QuestionDto> questions = mockTestService.getQuestions(test.getId());
                    return ResponseEntity.ok(Map.of(
                            "testId", test.getId(),
                            "duration", test.getDuration(),
                            "totalQuestions", test.getTotalQuestions(),
                            "startedAt", test.getStartedAt().toString(),
                            "questions", questions
                    ));
                })
                .orElse(ResponseEntity.ok(Map.of("active", false)));
    }

    @PostMapping("/{testId}/abandon")
    public ResponseEntity<?> abandonTest(@PathVariable Long testId) {
        try {
            mockTestService.abandonTest(testId);
            return ResponseEntity.ok(Map.of("status", "abandoned"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{testId}/answer")
    public ResponseEntity<?> submitAnswer(@PathVariable Long testId, @RequestBody AnswerSubmitRequest request) {
        try {
            mockTestService.submitAnswer(testId, request);
            return ResponseEntity.ok(Map.of("status", "saved"));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Could not save answer: " + e.getMessage()));
        }
    }

    @PostMapping("/{testId}/submit")
    public ResponseEntity<?> submitTest(@PathVariable Long testId, @RequestParam(required = false) String reason) {
        try {
            EvaluationDto evaluation = mockTestService.submitTest(testId, reason);
            return ResponseEntity.ok(evaluation);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Could not submit test: " + e.getMessage()));
        }
    }

    @GetMapping("/{testId}/results")
    public ResponseEntity<?> getResults(@PathVariable Long testId) {
        try {
            TestResultsResponse results = mockTestService.getTestResults(testId);
            return ResponseEntity.ok(results);
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Could not load results: " + e.getMessage()));
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats(@RequestParam Long userId) {
        return ResponseEntity.ok(testStatsService.getStatsForUser(userId));
    }
    
    
    @GetMapping("/history")
    public ResponseEntity<?> getHistory(@RequestParam Long userId) {
        return ResponseEntity.ok(mockTestService.getHistoryForUser(userId));
    }
    
    
//    @PostMapping("/{testId}/violation")
//    public ResponseEntity<?> recordViolation(@PathVariable Long testId, @RequestBody Map<String, String> body) {
//        try {
//            String reason = body.getOrDefault("reason", "UNKNOWN");
//            ViolationResponse response = mockTestService.recordViolation(testId, reason);
//            return ResponseEntity.ok(response);
//        } catch (Exception e) {
//            return ResponseEntity.status(500).body(Map.of("message", e.getMessage()));
//        }
//    }
    
 // Backup only — fires via sendBeacon if the tab is actually closed before the
 // normal submit call can complete. No evaluation here; sendBeacon can't wait.
    @PostMapping("/{testId}/leave")
    public ResponseEntity<?> leaveTest(@PathVariable Long testId) {
        mockTestService.markLeftBehind(testId);
        return ResponseEntity.ok().build();
    }
    @GetMapping("/violations")
    public ResponseEntity<?> getViolationStats(@RequestParam Long userId) {
        return ResponseEntity.ok(mockTestService.getViolationStats(userId));
    }
}