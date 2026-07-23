package com.career.service;

import com.career.dto.*;
import com.career.enums.QuestionType;
import com.career.enums.TestStatus;
import com.career.enums.TestTrack;
import com.career.model.*;
import com.career.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.career.dto.EvaluationDto;
import com.career.dto.QuestionResultDto;
import com.career.dto.TestResultsResponse;
import java.util.Map;
import java.util.HashMap;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import com.career.dto.TestHistoryDto;
import com.career.dto.FlaggedTestDto;
import java.util.ArrayList;
@Service
public class MockTestService {

    @Autowired private MockTestRepository mockTestRepository;
    @Autowired private QuestionRepository questionRepository;
    @Autowired private MockAnswerRepository mockAnswerRepository;
    @Autowired private ExplanationRepository explanationRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private ResumeService resumeService;
    @Autowired private QuestionGenerationService questionGenerationService;
    @Autowired private EvaluationService evaluationService;
    @Autowired private EvaluationRepository evaluationRepository;
    private static final int DEFAULT_QUESTION_COUNT = 10;
    private static final int DEFAULT_DURATION_MINUTES = 30;
//    private static final int MAX_VIOLATIONS = 3;


    public MockTest startTest(StartTestRequest request) {
        Long userId = request.getUserId();

        boolean hasActive = mockTestRepository.existsByUserIdAndStatus(userId, TestStatus.IN_PROGRESS);
        if (hasActive) {
            throw new IllegalStateException("You already have an active test in progress. Finish or let it expire before starting a new one.");
        }

        TestTrack track = TestTrack.valueOf(request.getTrack());
        int count = request.getQuestionCount() != null ? request.getQuestionCount() : DEFAULT_QUESTION_COUNT;
        int duration = request.getDurationMinutes() != null ? request.getDurationMinutes() : DEFAULT_DURATION_MINUTES;

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("User not found: " + userId));

        MockTest test = new MockTest();
        test.setTrack(track);
        test.setTargetCompany(track == TestTrack.COMPANY_SPECIFIC ? request.getCompany() : null);
        test.setTargetRole(request.getRole());
        test.setStatus(TestStatus.IN_PROGRESS);
        test.setStartedAt(LocalDateTime.now());
        test.setDuration(duration);
        test.setTotalQuestions(count);
        test.setAnsweredQuestions(0);
        test.setCompleted(false);
        test.setUser(user);

        test = mockTestRepository.save(test);

        String resumeText = "";
        if (track == TestTrack.PERSONAL_DEVELOPMENT) {
            resumeText = request.getResumeId() != null
                    ? getResumeTextById(request.getResumeId(), userId)
                    : getLatestResumeText(userId);
        }

        List<Question> questions = questionGenerationService.generateQuestions(
                track, resumeText, request.getCompany(), request.getRole(),
                request.getExperienceLevel(), count);

        for (Question q : questions) {
            q.setMockTest(test);
        }
        questionRepository.saveAll(questions);

        return test;
    }

    public List<QuestionDto> getQuestions(Long testId) {
        List<Question> questions = questionRepository.findByMockTestIdOrderByOrderIndexAsc(testId);
        return questions.stream().map(this::toDto).collect(Collectors.toList());
    }

    public void submitAnswer(Long testId, AnswerSubmitRequest request) {
        MockTest test = mockTestRepository.findById(testId)
                .orElseThrow(() -> new NoSuchElementException("Test not found: " + testId));

        if (test.getStatus() != TestStatus.IN_PROGRESS) {
            throw new IllegalStateException("This test is no longer active.");
        }

        Question question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new NoSuchElementException("Question not found"));

        boolean alreadyAnswered = mockAnswerRepository
                .findByMockTestIdAndQuestionId(testId, question.getId()).isPresent();

        MockAnswer answer = new MockAnswer();
        answer.setQuestion(question);
        answer.setUserAnswer(request.getUserAnswer());
        answer.setMockTest(test);

        Explanation explanation;
        if (question.getType() == QuestionType.SHORT_ANSWER) {
            explanation = evaluationService.gradeShortAnswer(question, answer);
            mockAnswerRepository.save(answer);
        } else {
            boolean correct = question.getCorrectAnswer() != null
                    && question.getCorrectAnswer().trim().equalsIgnoreCase(request.getUserAnswer().trim());
            answer.setCorrect(correct);
            mockAnswerRepository.save(answer);
            explanation = evaluationService.explainObjectiveAnswer(question, answer);
        }

        explanation.setAnswer(answer);
        explanationRepository.save(explanation);

        if (!alreadyAnswered) {
            test.setAnsweredQuestions(test.getAnsweredQuestions() + 1);
            mockTestRepository.save(test);
        }
    }



    public Optional<MockTest> getActiveTest(Long userId) {
        return mockTestRepository.findFirstByUserIdAndStatus(userId, TestStatus.IN_PROGRESS);
    }

    public void abandonTest(Long testId) {
        MockTest test = mockTestRepository.findById(testId)
                .orElseThrow(() -> new NoSuchElementException("Test not found: " + testId));

        if (test.getStatus() != TestStatus.IN_PROGRESS) {
            throw new IllegalStateException("This test is not currently active.");
        }

        test.setStatus(TestStatus.ABANDONED);
        test.setCompleted(false);
        mockTestRepository.save(test);
    }

    private QuestionDto toDto(Question q) {
        List<String> options = null;
        if (q.getOptionsJson() != null) {
            try {
                options = new com.fasterxml.jackson.databind.ObjectMapper()
                        .readValue(q.getOptionsJson(), List.class);
            } catch (Exception ignored) {}
        }
        return new QuestionDto(q.getId(), q.getType().name(), q.getQuestionText(), options, q.getOrderIndex());
    }

    private String getLatestResumeText(Long userId) {
        List<com.career.dto.ResumeSummary> resumes = resumeService.getAllByUserId(userId);
        
        if (resumes.isEmpty()) {
            throw new IllegalStateException("No saved resume found. Please upload a resume first for personal development mode.");
        }
        Long latestId = resumes.get(0).getId();
        try {
            return resumeService.getExtractedTextById(latestId, userId);
        } catch (Exception e) {
            throw new RuntimeException("Could not read resume for question generation.", e);
        }
    }
    private String getResumeTextById(Long resumeId, Long userId) {
        try {
            return resumeService.getExtractedTextById(resumeId, userId);
        } catch (Exception e) {
            throw new RuntimeException("Could not read the selected resume for question generation.", e);
        }
    }
    //
 // to: evaluation related 
    public EvaluationDto submitTest(Long testId) {
        MockTest test = mockTestRepository.findById(testId)
                .orElseThrow(() -> new NoSuchElementException("Test not found: " + testId));

        if (test.getStatus() != TestStatus.IN_PROGRESS) {
            throw new IllegalStateException("This test has already been submitted or has expired.");
        }

        List<Question> allQuestions = questionRepository.findByMockTestIdOrderByOrderIndexAsc(testId);
        List<MockAnswer> answers = mockAnswerRepository.findByMockTestId(testId);

        test.setSubmittedAt(LocalDateTime.now());
        test.setStatus(TestStatus.COMPLETED);
        test.setCompleted(true);
        mockTestRepository.save(test);

        Evaluation evaluation = evaluationService.evaluateTest(test, allQuestions, answers);

        return new EvaluationDto(
                testId,
                evaluation.getOverallScore(),
                evaluation.getStrengths(),
                evaluation.getWeaknesses(),
                evaluation.getImprovementAreas(),
                evaluation.getOverallFeedback()
        );
    }

    public TestResultsResponse getTestResults(Long testId) {
        MockTest test = mockTestRepository.findById(testId)
                .orElseThrow(() -> new NoSuchElementException("Test not found: " + testId));

        Evaluation evaluation = evaluationRepository.findByMockTestId(testId)
                .orElseThrow(() -> new NoSuchElementException("No evaluation found for this test."));

        List<Question> allQuestions = questionRepository.findByMockTestIdOrderByOrderIndexAsc(testId);
        List<MockAnswer> answers = mockAnswerRepository.findByMockTestId(testId);

        Map<Long, MockAnswer> answersByQuestionId = new HashMap<>();
        for (MockAnswer a : answers) answersByQuestionId.put(a.getQuestion().getId(), a);

        List<QuestionResultDto> questionResults = new ArrayList<>();
        for (Question question : allQuestions) {
            MockAnswer answer = answersByQuestionId.get(question.getId());
            String explanationText = null;
            String tipText = null;
            String userAnswer = null;
            Boolean correct = null;

            if (answer != null) {
                userAnswer = answer.getUserAnswer();
                correct = answer.getCorrect();
                Optional<Explanation> explanationOpt = explanationRepository.findByAnswerId(answer.getId());
                if (explanationOpt.isPresent()) {
                    explanationText = explanationOpt.get().getExplanation();
                    tipText = explanationOpt.get().getInterviewTip();
                }
            }

            questionResults.add(new QuestionResultDto(
                    question.getId(),
                    question.getType().name(),
                    question.getQuestionText(),
                    userAnswer,
                    question.getCorrectAnswer(),
                    correct,
                    explanationText,
                    tipText
            ));
        }

        EvaluationDto evaluationDto = new EvaluationDto(
                testId,
                evaluation.getOverallScore(),
                evaluation.getStrengths(),
                evaluation.getWeaknesses(),
                evaluation.getImprovementAreas(),
                evaluation.getOverallFeedback()
        );

        TestResultsResponse response = new TestResultsResponse(evaluationDto, test.getTargetRole(), test.getTargetCompany(), questionResults);
        response.setStatus(test.getStatus().name());
        response.setTerminationReason(test.getTerminationReason());
        return response;
    }
    
    public List<TestHistoryDto> getHistoryForUser(Long userId) {
        List<MockTest> tests = mockTestRepository.findByUserIdOrderByStartedAtDesc(userId);
        List<TestHistoryDto> history = new ArrayList<>();

        for (MockTest t : tests) {
            if (t.getStatus() != TestStatus.COMPLETED) continue;

            Double score = evaluationRepository.findByMockTestId(t.getId())
                    .map(Evaluation::getOverallScore)
                    .orElse(null);

            history.add(new TestHistoryDto(
                    t.getId(),
                    t.getTrack() != null ? t.getTrack().name() : null,
                    t.getTargetRole(),
                    t.getTargetCompany(),
                    t.getSubmittedAt() != null ? t.getSubmittedAt().toString() : null,
                    score
            ));
        }
        return history;
    }
    
    
    
    public EvaluationDto submitTest(Long testId, String terminationReason) {
        MockTest test = mockTestRepository.findById(testId)
                .orElseThrow(() -> new NoSuchElementException("Test not found: " + testId));

        if (test.getStatus() != TestStatus.IN_PROGRESS) {
            throw new IllegalStateException("This test has already been submitted or has expired.");
        }

        List<Question> allQuestions = questionRepository.findByMockTestIdOrderByOrderIndexAsc(testId);
        List<MockAnswer> answers = mockAnswerRepository.findByMockTestId(testId);

        test.setSubmittedAt(LocalDateTime.now());
        test.setCompleted(terminationReason == null);
        test.setStatus(terminationReason != null ? TestStatus.TERMINATED_CHEATING : TestStatus.COMPLETED);
        test.setTerminationReason(terminationReason);
        mockTestRepository.save(test);

        Evaluation evaluation = evaluationService.evaluateTest(test, allQuestions, answers);

        return new EvaluationDto(
                testId,
                evaluation.getOverallScore(),
                evaluation.getStrengths(),
                evaluation.getWeaknesses(),
                evaluation.getImprovementAreas(),
                evaluation.getOverallFeedback()
        );
    }

    public void markLeftBehind(Long testId) {
        MockTest test = mockTestRepository.findById(testId).orElse(null);
        if (test == null || test.getStatus() != TestStatus.IN_PROGRESS) return;
        test.setStatus(TestStatus.ABANDONED);
        test.setTerminationReason("LEFT_PAGE");
        test.setSubmittedAt(LocalDateTime.now());
        test.setCompleted(false);
        mockTestRepository.save(test);
    }
    
    public ViolationStatsDto getViolationStats(Long userId) {
        List<MockTest> tests = mockTestRepository.findByUserIdOrderByStartedAtDesc(userId);

        int abandoned = 0;
        int terminatedCheating = 0;
        Map<String, Integer> reasonBreakdown = new HashMap<>();
        List<FlaggedTestDto> flaggedTests = new ArrayList<>();

        for (MockTest t : tests) {
            if (t.getStatus() == TestStatus.ABANDONED) {
                abandoned++;
                flaggedTests.add(new FlaggedTestDto(
                        t.getId(), t.getTargetRole(), t.getTargetCompany(),
                        t.getStatus().name(), t.getTerminationReason(),
                        t.getSubmittedAt() != null ? t.getSubmittedAt().toString() : null
                ));
            } else if (t.getStatus() == TestStatus.TERMINATED_CHEATING) {
                terminatedCheating++;
                String reason = t.getTerminationReason() != null ? t.getTerminationReason() : "UNKNOWN";
                reasonBreakdown.merge(reason, 1, Integer::sum);
                flaggedTests.add(new FlaggedTestDto(
                        t.getId(), t.getTargetRole(), t.getTargetCompany(),
                        t.getStatus().name(), t.getTerminationReason(),
                        t.getSubmittedAt() != null ? t.getSubmittedAt().toString() : null
                ));
            }
        }

        return new ViolationStatsDto(abandoned + terminatedCheating, abandoned, terminatedCheating, reasonBreakdown, flaggedTests);
    }
}