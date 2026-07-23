package com.career.model;

import org.hibernate.annotations.JdbcTypeCode;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Builder;
@Builder
@Entity
@Table(name = "mock_answers")
public class MockAnswer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id")
    private Question question;

    @Lob
    @JdbcTypeCode(java.sql.Types.LONGVARCHAR)
    private String userAnswer;

    private Boolean correct;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mock_test_id")
    private MockTest mockTest;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Question getQuestion() {
		return question;
	}

	public void setQuestion(Question question) {
		this.question = question;
	}

	public String getUserAnswer() {
		return userAnswer;
	}

	public void setUserAnswer(String userAnswer) {
		this.userAnswer = userAnswer;
	}

	public Boolean getCorrect() {
		return correct;
	}

	public void setCorrect(Boolean correct) {
		this.correct = correct;
	}

	public MockTest getMockTest() {
		return mockTest;
	}

	public void setMockTest(MockTest mockTest) {
		this.mockTest = mockTest;
	}

	public MockAnswer(Long id, Question question, String userAnswer, Boolean correct, MockTest mockTest) {
		super();
		this.id = id;
		this.question = question;
		this.userAnswer = userAnswer;
		this.correct = correct;
		this.mockTest = mockTest;
	}

	public MockAnswer() {
		super();
		// TODO Auto-generated constructor stub
	}

	@Override
	public String toString() {
		return "MockAnswer [id=" + id + ", question=" + question + ", userAnswer=" + userAnswer + ", correct=" + correct
				+ ", mockTest=" + mockTest + "]";
	}
    
}
