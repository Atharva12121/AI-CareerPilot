package com.career.service;

import com.career.dto.ResumeAnalysisResult;
import com.career.dto.SuggestionsResult;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class LlmService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final int MAX_ATTEMPTS = 3;

    public String extractSkillKeywords(String resumeText) {
        if (resumeText == null || resumeText.trim().isEmpty()) {
            throw new IllegalArgumentException("Resume text is empty. Cannot extract skills.");
        }
        if (resumeText.trim().length() < 50) {
            throw new IllegalArgumentException("Extracted resume text is too short to analyze reliably. The PDF may be scanned/image-based.");
        }

        String prompt = """
            Extract only skill keywords from this resume.

            Return ONLY a valid JSON array of strings. No markdown. No explanation.
            No preamble, no follow-up questions — output the JSON array and nothing else,
            even if the resume text seems incomplete. Do the best you can with what is given.
            If truly no skills are found, return [].

            Resume text:
            %s
            """.formatted(resumeText);

        RuntimeException lastError = null;

        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            String rawResponse = callGemini(prompt);
            String cleaned = cleanJsonResponse(rawResponse);

            try {
                JsonNode parsed = objectMapper.readTree(cleaned);
                if (parsed.isArray() && !parsed.isEmpty()) {
                    return cleaned;
                }
                lastError = new RuntimeException("Empty skills array on attempt " + attempt + ". Raw: " + rawResponse);
            } catch (Exception e) {
                lastError = new RuntimeException("Invalid JSON on attempt " + attempt + ". Raw: " + rawResponse, e);
            }
            System.out.println("extractSkillKeywords attempt " + attempt + " failed, retrying...");
        }

        throw new RuntimeException(
            "Could not extract skills from this resume after " + MAX_ATTEMPTS + " attempts. The resume text may be unclear or too sparse.",
            lastError
        );
    }

    public ResumeAnalysisResult analyzeResumeSkills(String extractedSkillJson, String role) {
        String lowerRole = role.toLowerCase();
        String prompt = """
            You are an ATS resume analyzer.

            Target role: %s

            Resume skill keywords:
            %s

        	Analyze only using these skill keywords.
            Respond with ONLY valid JSON in exactly this shape, no markdown, no explanation:
            {
              "atsScore": <integer 0-100>,
              "skillBars": [ { "label": "<skill name>", "value": <integer 0-100> }, ... up to 8 skills ],
              "extractedKeywords": [ { "keyword": "<keyword>", "count": <integer> }, ... up to 10 keywords ],
              "suggestions": []
            }

            Do not include "skills", "strengths", or "weaknesses".
            Do not ask follow-up questions or add commentary — respond with ONLY the JSON object above.
            """.formatted(lowerRole, extractedSkillJson);

        return callGeminiWithRetry(prompt, ResumeAnalysisResult.class,
                "Could not analyze this resume against the target role. Please try again.");
    }

    public SuggestionsResult getSuggestionsFromSkills(String extractedSkillJson, String role) {
        String prompt = """
            You are a resume improvement advisor.

            Target role: %s

            Resume skill keywords:
            %s

            Based only on these skills and the target role, respond with ONLY valid JSON in exactly this shape,
            no markdown, no explanation, no follow-up questions:
            {
              "missingSkills": [ "<skill commonly expected for this role but not found>", ... 4 to 8 items ],
              "suggestions": [ "<specific, actionable improvement>", ... 4 to 6 items ],
              "overallFeedback": "<2-4 sentence summary of the resume's overall quality>",
              "feedback": "<2-4 sentence professional evaluation of the resume for the target role>",
              "strengths": [
                "<List 3-5 key strengths of the resume, highlighting technical skills, relevant experience, projects, achievements, or qualifications that align well with the target role>"
              ],
              "areasForImprovement": [
                "<List 3-5 weaknesses or areas where the resume lacks sufficient information, relevant experience, technical skills, project details, or ATS optimization for the target role>"
              ],
              "recommendations": [
                "<List 4-6 specific, actionable recommendations to improve the resume, strengthen the candidate's profile, increase ATS compatibility, and better align it with the target role>"
              ]
            }
            """.formatted(role, extractedSkillJson);

        return callGeminiWithRetry(prompt, SuggestionsResult.class,
                "Could not generate suggestions for this resume. Please try again.");
    }

    /**
     * Shared retry wrapper for any Gemini call expecting structured JSON output.
     * Gemini is non-deterministic — it occasionally replies conversationally instead
     * of returning JSON. Retrying almost always succeeds on the 2nd or 3rd attempt.
     */
    private <T> T callGeminiWithRetry(String prompt, Class<T> targetType, String friendlyErrorMessage) {
        Exception lastError = null;

        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            String rawResponse = callGemini(prompt);
            String cleaned = cleanJsonResponse(rawResponse);

            try {
                return objectMapper.readValue(cleaned, targetType);
            } catch (Exception e) {
                lastError = e;
                System.out.println("callGeminiWithRetry attempt " + attempt + " failed to parse JSON, retrying... Raw: " + rawResponse);
            }
        }

        throw new RuntimeException(friendlyErrorMessage, lastError);
    }

    private String callGemini(String prompt) {
        String requestBody = """
            {
              "contents": [
                { "parts": [ { "text": %s } ] }
              ]
            }
            """.formatted(objectMapper.valueToTree(prompt).toString());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

        String url = apiUrl + "?key=" + apiKey;
        String response;
        try {
            response = restTemplate.postForObject(url, entity, String.class);
        } catch (Exception e) {
            throw new RuntimeException("Could not reach the AI service. Please check your connection and try again.", e);
        }

        try {
            JsonNode root = objectMapper.readTree(response);
            return root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Gemini response: " + e.getMessage(), e);
        }
    }

    public String generateFreeform(String prompt) {
        return callGemini(prompt);
    }

    private String cleanJsonResponse(String rawText) {
        String cleaned = rawText.trim();
        if (cleaned.startsWith("```")) {
            cleaned = cleaned.replaceAll("^```json\\s*", "")
                    .replaceAll("^```\\s*", "")
                    .replaceAll("```\\s*$", "");
        }
        return cleaned.trim();
    }

    public ResumeAnalysisResult analyzeResume(String resumeText, String role) {
        String extractedSkillJson = extractSkillKeywords(resumeText);
        return analyzeResumeSkills(extractedSkillJson, role);
    }

    public SuggestionsResult getSuggestions(String resumeText, String role) {
        String extractedSkillJson = extractSkillKeywords(resumeText);
        return getSuggestionsFromSkills(extractedSkillJson, role);
    }
}