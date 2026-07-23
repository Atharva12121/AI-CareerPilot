package com.career.model;
import java.time.LocalDateTime;

import com.career.enums.TestStatus;
import com.career.enums.TestTrack;
import lombok.*;
import jakarta.persistence.*;
@Entity
@Getter
@Setter
//@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "mock_tests")
public class MockTest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private TestTrack track;

    private String targetCompany;
    private String targetRole;

    @Enumerated(EnumType.STRING)
    private TestStatus status;

    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;
    private Integer duration;
    private Integer totalQuestions;
    private Integer answeredQuestions;
    private Boolean completed;
    private Boolean proctoringPassed;

    private String terminationReason; // null, "FULLSCREEN_EXIT", "TAB_SWITCH", "LEFT_PAGE"


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

//    public Integer getViolationCount() {
//        return violationCount;
//    }
//
//    public void setViolationCount(Integer violationCount) {
//        this.violationCount = violationCount;
//    }

    public String getTerminationReason() {
        return terminationReason;
    }

    public void setTerminationReason(String terminationReason) {
        this.terminationReason = terminationReason;
    }
	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public TestTrack getTrack() {
		return track;
	}

	public void setTrack(TestTrack track) {
		this.track = track;
	}

	public String getTargetCompany() {
		return targetCompany;
	}

	public void setTargetCompany(String targetCompany) {
		this.targetCompany = targetCompany;
	}

	public String getTargetRole() {
		return targetRole;
	}

	public void setTargetRole(String targetRole) {
		this.targetRole = targetRole;
	}

	public TestStatus getStatus() {
		return status;
	}

	public void setStatus(TestStatus status) {
		this.status = status;
	}

	public LocalDateTime getStartedAt() {
		return startedAt;
	}

	public void setStartedAt(LocalDateTime startedAt) {
		this.startedAt = startedAt;
	}

	public LocalDateTime getSubmittedAt() {
		return submittedAt;
	}

	public void setSubmittedAt(LocalDateTime submittedAt) {
		this.submittedAt = submittedAt;
	}

	public Integer getDuration() {
		return duration;
	}

	public void setDuration(Integer duration) {
		this.duration = duration;
	}

	public Integer getTotalQuestions() {
		return totalQuestions;
	}

	public void setTotalQuestions(Integer totalQuestions) {
		this.totalQuestions = totalQuestions;
	}

	public Integer getAnsweredQuestions() {
		return answeredQuestions;
	}

	public void setAnsweredQuestions(Integer answeredQuestions) {
		this.answeredQuestions = answeredQuestions;
	}

	public Boolean getCompleted() {
		return completed;
	}

	public void setCompleted(Boolean completed) {
		this.completed = completed;
	}

	public Boolean getProctoringPassed() {
		return proctoringPassed;
	}

	public void setProctoringPassed(Boolean proctoringPassed) {
		this.proctoringPassed = proctoringPassed;
	}

	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}

	public MockTest() {
		super();
		// TODO Auto-generated constructor stub
	}

	public MockTest(Long id, TestTrack track, String targetCompany, String targetRole, TestStatus status,
			LocalDateTime startedAt, LocalDateTime submittedAt, Integer duration, Integer totalQuestions,
			Integer answeredQuestions, Boolean completed, Boolean proctoringPassed, User user) {
		super();
		this.id = id;
		this.track = track;
		this.targetCompany = targetCompany;
		this.targetRole = targetRole;
		this.status = status;
		this.startedAt = startedAt;
		this.submittedAt = submittedAt;
		this.duration = duration;
		this.totalQuestions = totalQuestions;
		this.answeredQuestions = answeredQuestions;
		this.completed = completed;
		this.proctoringPassed = proctoringPassed;
		this.user = user;
	}

	@Override
	public String toString() {
		return "MockTest [id=" + id + ", track=" + track + ", targetCompany=" + targetCompany + ", targetRole="
				+ targetRole + ", status=" + status + ", startedAt=" + startedAt + ", submittedAt=" + submittedAt
				+ ", duration=" + duration + ", totalQuestions=" + totalQuestions + ", answeredQuestions="
				+ answeredQuestions + ", completed=" + completed + ", proctoringPassed=" + proctoringPassed + ", user="
				+ user + "]";
	}
    
    
}