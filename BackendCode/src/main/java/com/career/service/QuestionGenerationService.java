package com.career.service;

import com.career.enums.QuestionType;
import com.career.enums.TestTrack;
import com.career.model.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class QuestionGenerationService {

    @Autowired
    private LlmService llmService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<Question> generateQuestions(TestTrack track, String resumeText, String company,
                                             String role, String experienceLevel, int count) {
        String prompt = buildPrompt(track, resumeText, company, role, experienceLevel, count);
        String raw = llmService.generateFreeform(prompt);
        String cleaned = cleanJson(raw);

        JsonNode arrayNode;
        try {
            arrayNode = objectMapper.readTree(cleaned);
        } catch (Exception e) {
            throw new RuntimeException("Could not generate questions — AI response wasn't valid JSON. Raw: " + raw, e);
        }

        if (!arrayNode.isArray() || arrayNode.isEmpty()) {
            throw new RuntimeException("No questions were generated. Please try again.");
        }

        List<Question> questions = new ArrayList<>();
        int order = 0;
        for (JsonNode node : arrayNode) {
            String type = node.path("type").asText("SHORT_ANSWER");
            String questionText = node.path("questionText").asText("");
            String correctAnswer = node.path("correctAnswer").asText(null);

            String optionsJson = null;
            if ("MCQ".equals(type) && node.has("options")) {
                optionsJson = node.get("options").toString();
            }

            questions.add(Question.builder()
                    .type(QuestionType.valueOf(type))
                    .questionText(questionText)
                    .optionsJson(optionsJson)
                    .correctAnswer(correctAnswer)
                    .orderIndex(order++)
                    .build());
        }
        return questions;
    }

    private String buildPrompt(TestTrack track, String resumeText, String company, String role,
                                String experienceLevel, int count) {
        String shapeInstruction = """
            Return ONLY a valid JSON array, no markdown, no explanation:
            [
              {
                "type": "MCQ" | "FILL_BLANK" | "SHORT_ANSWER",
                "questionText": "...",
                "options": ["...", "...", "...", "..."],
                "correctAnswer": "..."
              }
            ]
            "options" should only be present for MCQ questions.
            """;

        if (track == TestTrack.PERSONAL_DEVELOPMENT) {
            return """
                You are an experienced technical interviewer.

                Generate %d interview practice questions by analyzing BOTH the candidate's resume and the target job role.

                Target Role: %s
                Candidate Experience Level: %s

                Instructions:
                - Analyze both the candidate's resume and the target job role before generating questions.
                - Base most questions on the candidate's actual skills, projects, and experience from the resume.
                - Ensure the questions reflect the responsibilities, technologies, and expectations of the target role.
                - Tailor every question to the candidate's experience level.
                - For freshers (0–1 years), focus on fundamentals, academic projects, internships, personal projects, coding skills, learning ability, and beginner-friendly real-world scenarios. Do NOT ask production, enterprise, leadership, or highly advanced system design questions.
                - For experienced candidates, gradually increase the difficulty by including implementation, debugging, optimization, architecture, and realistic production scenarios appropriate to their experience.
                - When the resume and target role differ, do not treat them as unrelated. Instead, create questions that connect the candidate's existing skills to the target role.
                - Ask how the candidate would transfer, adapt, or apply their current knowledge to technologies, frameworks, and responsibilities required for the target role.
                - Generate comparison, migration, and adaptation questions where appropriate.
                - Include realistic scenario-based questions that simulate day-to-day work in the target role. The scenario complexity must match the candidate's experience level.
                - If technologies required for the target role are missing from the resume, ask learning and adaptation questions instead of assuming prior experience.
                - Evaluate transferable skills, problem-solving ability, reasoning, architectural understanding, and learning approach.
                - Avoid unrelated, repetitive, or purely theoretical questions.

                Question Distribution:
                - About 40%% Multiple Choice Questions (MCQ)
                - About 20%% Fill in the Blank
                - About 40%% Short Answer

                %s

                Resume:
                %s
                """.formatted(
                        count,
                        role,
                        experienceLevel,
                        shapeInstruction,
                        resumeText
                );
        }
        return """
            You are simulating a %s interview for the role of %s (experience level: %s),
            based on publicly known patterns of how %s typically interviews for this role
            — common focus areas, question style, and format.

            Generate %d realistic practice questions in that style.
            Mix of types: about 40%% MCQ, 20%% fill-in-the-blank, 40%% short-answer.

            %s
            """.formatted(company, role, experienceLevel, company, count, shapeInstruction);
    }

    private String cleanJson(String raw) {
        String cleaned = raw.trim();
        if (cleaned.startsWith("```")) {
            cleaned = cleaned.replaceAll("^```json\\s*", "")
                    .replaceAll("^```\\s*", "")
                    .replaceAll("```\\s*$", "");
        }
        return cleaned.trim();
    }
}