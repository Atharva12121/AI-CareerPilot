package com.career.repository;

import com.career.model.MockTest;
import com.career.enums.TestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface MockTestRepository extends JpaRepository<MockTest, Long> {
	  boolean existsByUserIdAndStatus(Long userId, TestStatus status);
	    List<MockTest> findByStatusAndStartedAtBefore(TestStatus status, LocalDateTime cutoff);
	    List<MockTest> findByUserIdOrderByStartedAtDesc(Long userId);
	    Optional<MockTest> findFirstByUserIdAndStatus(Long userId, TestStatus status);
}