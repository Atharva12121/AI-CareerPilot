package com.career.model;

import org.hibernate.annotations.JdbcTypeCode;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Builder;

@Entity
@Builder
@Table(name = "explanations")
public class Explanation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Lob
    @JdbcTypeCode(java.sql.Types.LONGVARCHAR)
    private String explanation;

    @Lob
    @JdbcTypeCode(java.sql.Types.LONGVARCHAR)
    private String interviewTip;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "answer_id")
    private MockAnswer answer;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getExplanation() {
		return explanation;
	}

	public void setExplanation(String explanation) {
		this.explanation = explanation;
	}

	public String getInterviewTip() {
		return interviewTip;
	}

	public void setInterviewTip(String interviewTip) {
		this.interviewTip = interviewTip;
	}

	public MockAnswer getAnswer() {
		return answer;
	}

	public void setAnswer(MockAnswer answer) {
		this.answer = answer;
	}

	public Explanation() {
		super();
		// TODO Auto-generated constructor stub
	}

	public Explanation(Long id, String explanation, String interviewTip, MockAnswer answer) {
		super();
		this.id = id;
		this.explanation = explanation;
		this.interviewTip = interviewTip;
		this.answer = answer;
	}

	@Override
	public String toString() {
		return "Explanation [id=" + id + ", explanation=" + explanation + ", interviewTip=" + interviewTip + ", answer="
				+ answer + "]";
	}
    
}