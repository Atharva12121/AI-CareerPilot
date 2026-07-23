package com.career.repository;

import com.career.model.MockAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MockAnswerRepository extends JpaRepository<MockAnswer, Long> {
    List<MockAnswer> findByMockTestId(Long mockTestId);
    Optional<MockAnswer> findByMockTestIdAndQuestionId(Long mockTestId, Long questionId);
}