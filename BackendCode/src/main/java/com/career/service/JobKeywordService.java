package com.career.service;

import com.career.dto.JobKeywordDto;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class JobKeywordService {

    @Autowired
    private LlmService llmService; // matches your actual class name, not "GeminiService"

    private final ObjectMapper objectMapper = new ObjectMapper();

    public JobKeywordDto extractKeywords(String resumeText) throws Exception {
    	String prompt = """
    			You are an expert resume parser and career advisor.

    			Your task is to determine the SINGLE best job title and preferred job location for searching jobs on the Adzuna Jobs API.

    			Rules:
    			- Analyze the entire resume, including projects, work experience, internships, technical skills, certifications, education, and achievements.
    			- Select the ONE job title that best matches the candidate's demonstrated skills and experience.
    			- Choose a job title that employers commonly use in job postings.
    			- Do not choose a role based only on one technology or one project.
    			- Consider the candidate's overall profile and strongest area of expertise.
    			- Prefer broad, industry-standard job titles over niche or highly specific ones.
    			- Do NOT invent experience, skills, roles, or locations that are not supported by the resume.
    			- If the resume mentions a preferred city, current city, or desired work location, return it.
    			- If no location can be determined from the resume, return an empty string.
    			- If the candidate is a fresher or student, recommend the most suitable entry-level job title based on their projects and skills.
    			- Return only one job title.
    			- The job title must contain 2-4 words.
    			- Return ONLY valid JSON.
    			- Do NOT include markdown, explanations, comments, or code fences.

    			Return exactly this JSON:

    			{
    			  "role": "",
    			  "location": ""
    			}

    			Where:
    			- role = the single best searchable job title for the candidate.
    			- location = preferred job location (city or state) if available; otherwise "".

    			Resume:

    			%s
    			""".formatted(resumeText);

        String rawResponse = llmService.generateFreeform(prompt); // see note below
        String cleaned = rawResponse.replaceAll("```json", "").replaceAll("```", "").trim();

        JsonNode node = objectMapper.readTree(cleaned);
        return new JobKeywordDto(
                node.path("role").asText(""),
                node.path("location").asText("")
               
        );
    }
}