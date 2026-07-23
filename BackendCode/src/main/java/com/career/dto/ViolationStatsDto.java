package com.career.dto;

import java.util.List;
import java.util.Map;

public class ViolationStatsDto {
    private int totalFlaggedTests;
    private int totalAbandoned;
    private int totalTerminatedCheating;
    private Map<String, Integer> reasonBreakdown;
    private List<FlaggedTestDto> flaggedTests; // NEW

    public ViolationStatsDto() {}

    public ViolationStatsDto(int totalFlaggedTests, int totalAbandoned, int totalTerminatedCheating,
                              Map<String, Integer> reasonBreakdown, List<FlaggedTestDto> flaggedTests) {
        this.totalFlaggedTests = totalFlaggedTests;
        this.totalAbandoned = totalAbandoned;
        this.totalTerminatedCheating = totalTerminatedCheating;
        this.reasonBreakdown = reasonBreakdown;
        this.flaggedTests = flaggedTests;
    }

    public int getTotalFlaggedTests() { return totalFlaggedTests; }
    public int getTotalAbandoned() { return totalAbandoned; }
    public int getTotalTerminatedCheating() { return totalTerminatedCheating; }
    public Map<String, Integer> getReasonBreakdown() { return reasonBreakdown; }
    public List<FlaggedTestDto> getFlaggedTests() { return flaggedTests; }
}