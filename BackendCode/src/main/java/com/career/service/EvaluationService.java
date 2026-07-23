package com.career.service;

import com.career.model.*;
import com.career.repository.EvaluationRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class EvaluationService {

    @Autowired private LlmService llmService;
    @Autowired private EvaluationRepository evaluationRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public Explanation explainObjectiveAnswer(Question question, MockAnswer answer) {
        String prompt = """
            Question type: %s
            Question: %s
            Options (if any): %s
            Correct answer: %s
            Candidate's answer: %s

            Respond with ONLY valid JSON, no markdown:
            {
              "explanation": "<2-3 sentences explaining why the correct answer is right, referencing the concept it tests>",
              "interviewTip": "<1-2 sentence tip relevant to this topic>"
            }
            """.formatted(
                    question.getType().name(),
                    question.getQuestionText(),
                    question.getOptionsJson() != null ? question.getOptionsJson() : "N/A",
                    question.getCorrectAnswer(),
                    answer.getUserAnswer()
            );

        String raw = llmService.generateFreeform(prompt);
        JsonNode node = parseJson(raw);

        Explanation explanation = new Explanation();
        explanation.setExplanation(node.path("explanation").asText(""));
        explanation.setInterviewTip(node.path("interviewTip").asText(""));
        explanation.setAnswer(answer);
        return explanation;
    }
    public Explanation gradeShortAnswer(Question question, MockAnswer answer) {
        String prompt = """
            You are grading an interview answer.

            Question: %s
            Candidate's answer: %s

            Respond with ONLY valid JSON, no markdown:
            {
              "correct": <true if the answer is substantively correct, false otherwise>,
              "explanation": "<2-3 sentence explanation of the correct/ideal answer>",
              "interviewTip": "<1-2 sentence tip for answering this type of question better>"
            }
            """.formatted(question.getQuestionText(), answer.getUserAnswer());

        String raw = llmService.generateFreeform(prompt);
        JsonNode node = parseJson(raw);

        answer.setCorrect(node.path("correct").asBoolean(false));

        return Explanation.builder()
                .explanation(node.path("explanation").asText(""))
                .interviewTip(node.path("interviewTip").asText(""))
                .answer(answer)
                .build();
    }

    public Evaluation evaluateTest(MockTest test, List<Question> allQuestions, List<MockAnswer> answers) {
        Map<Long, MockAnswer> answersByQuestionId = new HashMap<>();
        for (MockAnswer a : answers) {
            answersByQuestionId.put(a.getQuestion().getId(), a);
        }

        StringBuilder qaSummary = new StringBuilder();
        int totalQuestions = allQuestions.size();
        int answeredCorrectly = 0;

        for (Question q : allQuestions) {
            MockAnswer a = answersByQuestionId.get(q.getId());
            qaSummary.append("Q: ").append(q.getQuestionText()).append("\n");
            if (a == null) {
                qaSummary.append("Answer: NOT ANSWERED\n\n");
            } else {
                qaSummary.append("Answer: ").append(a.getUserAnswer())
                        .append("\nCorrect: ").append(Boolean.TRUE.equals(a.getCorrect()))
                        .append("\n\n");
                if (Boolean.TRUE.equals(a.getCorrect())) answeredCorrectly++;
            }
        }

        String role = test.getTargetRole();
        String prompt = """
            You are an interview evaluator. Target role: %s
            Total questions in this test: %d. Correctly answered: %d. Treat unanswered questions as incorrect
            when scoring — the score must be out of the FULL question count, not just attempted ones.

            Questions and answers:
            %s

            Respond with ONLY valid JSON, no markdown:
            {
              "overallScore": <0-100 integer, scored against all %d questions>,
              "strengths": "<2-3 sentences>",
              "weaknesses": "<2-3 sentences>",
              "improvementAreas": "<2-3 sentences, actionable>",
              "overallFeedback": "<2-4 sentence summary>"
            }
            """.formatted(role, totalQuestions, answeredCorrectly, qaSummary.toString(), totalQuestions);

        String raw = llmService.generateFreeform(prompt);
        JsonNode node = parseJson(raw);

        Evaluation evaluation = new Evaluation();
        evaluation.setOverallScore(node.path("overallScore").asDouble(0));
        evaluation.setStrengths(node.path("strengths").asText(""));
        evaluation.setWeaknesses(node.path("weaknesses").asText(""));
        evaluation.setImprovementAreas(node.path("improvementAreas").asText(""));
        evaluation.setOverallFeedback(node.path("overallFeedback").asText(""));
        evaluation.setEvaluatedAt(LocalDateTime.now());
        evaluation.setMockTest(test);

        return evaluationRepository.save(evaluation);
    }

    private JsonNode parseJson(String raw) {
        String cleaned = raw.trim();
        if (cleaned.startsWith("```")) {
            cleaned = cleaned.replaceAll("^```json\\s*", "")
                    .replaceAll("^```\\s*", "")
                    .replaceAll("```\\s*$", "");
        }
        try {
            return objectMapper.readTree(cleaned.trim());
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse LLM evaluation output: " + e.getMessage() + " | raw: " + cleaned, e);
        }
    }
}