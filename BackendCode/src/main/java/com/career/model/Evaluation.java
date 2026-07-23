package com.career.model;


import java.time.LocalDateTime;

import org.hibernate.annotations.JdbcTypeCode;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "evaluations")
@Builder
public class Evaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double overallScore;

    @Lob
    @JdbcTypeCode(java.sql.Types.LONGVARCHAR)
    private String strengths;

    @Lob
    @JdbcTypeCode(java.sql.Types.LONGVARCHAR)
    private String weaknesses;

    @Lob
    @JdbcTypeCode(java.sql.Types.LONGVARCHAR)
    private String improvementAreas;

    @Lob
    @JdbcTypeCode(java.sql.Types.LONGVARCHAR)
    private String overallFeedback;

    private LocalDateTime evaluatedAt;

    @OneToOne
    @JoinColumn(name = "mock_test_id")
    private MockTest mockTest;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Double getOverallScore() {
		return overallScore;
	}

	public void setOverallScore(Double overallScore) {
		this.overallScore = overallScore;
	}

	public String getStrengths() {
		return strengths;
	}

	public void setStrengths(String strengths) {
		this.strengths = strengths;
	}

	public String getWeaknesses() {
		return weaknesses;
	}

	public void setWeaknesses(String weaknesses) {
		this.weaknesses = weaknesses;
	}

	public String getImprovementAreas() {
		return improvementAreas;
	}

	public void setImprovementAreas(String improvementAreas) {
		this.improvementAreas = improvementAreas;
	}

	public String getOverallFeedback() {
		return overallFeedback;
	}

	public void setOverallFeedback(String overallFeedback) {
		this.overallFeedback = overallFeedback;
	}

	public LocalDateTime getEvaluatedAt() {
		return evaluatedAt;
	}

	public void setEvaluatedAt(LocalDateTime evaluatedAt) {
		this.evaluatedAt = evaluatedAt;
	}

	public MockTest getMockTest() {
		return mockTest;
	}

	public void setMockTest(MockTest mockTest) {
		this.mockTest = mockTest;
	}

	public Evaluation() {
		super();
		// TODO Auto-generated constructor stub
	}

	public Evaluation(Long id, Double overallScore, String strengths, String weaknesses, String improvementAreas,
			String overallFeedback, LocalDateTime evaluatedAt, MockTest mockTest) {
		super();
		this.id = id;
		this.overallScore = overallScore;
		this.strengths = strengths;
		this.weaknesses = weaknesses;
		this.improvementAreas = improvementAreas;
		this.overallFeedback = overallFeedback;
		this.evaluatedAt = evaluatedAt;
		this.mockTest = mockTest;
	}

	@Override
	public String toString() {
		return "Evaluation [id=" + id + ", overallScore=" + overallScore + ", strengths=" + strengths + ", weaknesses="
				+ weaknesses + ", improvementAreas=" + improvementAreas + ", overallFeedback=" + overallFeedback
				+ ", evaluatedAt=" + evaluatedAt + ", mockTest=" + mockTest + "]";
	}
    
}
