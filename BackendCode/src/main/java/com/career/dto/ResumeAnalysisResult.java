package com.career.dto;
import java.util.List;

public class ResumeAnalysisResult {

    private int atsScore;
    private List<SkillBar> skillBars;
    private List<KeywordCount> extractedKeywords;
    private List<String> missingSkills;
    private List<String> suggestions;

    public ResumeAnalysisResult() {
    }

    public ResumeAnalysisResult(int atsScore, List<SkillBar> skillBars,
                                 List<KeywordCount> extractedKeywords,
                                 List<String> missingSkills, List<String> suggestions) {
        this.atsScore = atsScore;
        this.skillBars = skillBars;
        this.extractedKeywords = extractedKeywords;
        this.missingSkills = missingSkills;
        this.suggestions = suggestions;
    }

    public int getAtsScore() { return atsScore; }
    public void setAtsScore(int atsScore) { this.atsScore = atsScore; }

    public List<SkillBar> getSkillBars() { return skillBars; }
    public void setSkillBars(List<SkillBar> skillBars) { this.skillBars = skillBars; }

    public List<KeywordCount> getExtractedKeywords() { return extractedKeywords; }
    public void setExtractedKeywords(List<KeywordCount> extractedKeywords) { this.extractedKeywords = extractedKeywords; }

    public List<String> getMissingSkills() { return missingSkills; }
    public void setMissingSkills(List<String> missingSkills) { this.missingSkills = missingSkills; }

    public List<String> getSuggestions() { return suggestions; }
    public void setSuggestions(List<String> suggestions) { this.suggestions = suggestions; }

    // ---- nested classes matching the two chart shapes your frontend expects ----

    public static class SkillBar {
        private String label;
        private int value;

        public SkillBar() {}
        public SkillBar(String label, int value) {
            this.label = label;
            this.value = value;
        }
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public int getValue() { return value; }
        public void setValue(int value) { this.value = value; }
    }

    public static class KeywordCount {
        private String keyword;
        private int count;

        public KeywordCount() {}
        public KeywordCount(String keyword, int count) {
            this.keyword = keyword;
            this.count = count;
        }
        public String getKeyword() { return keyword; }
        public void setKeyword(String keyword) { this.keyword = keyword; }
        public int getCount() { return count; }
        public void setCount(int count) { this.count = count; }
    }
}