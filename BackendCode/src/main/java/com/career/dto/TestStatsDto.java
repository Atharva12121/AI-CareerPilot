package com.career.dto;

public class TestStatsDto {
    private Double averageScore;
    private Double bestScore;
    private int totalTestsTaken;

    public TestStatsDto(Double averageScore, Double bestScore, int totalTestsTaken) {
        this.averageScore = averageScore;
        this.bestScore = bestScore;
        this.totalTestsTaken = totalTestsTaken;
    }

    public Double getAverageScore() { return averageScore; }
    public Double getBestScore() { return bestScore; }
    public int getTotalTestsTaken() { return totalTestsTaken; }
}