package com.career.repository;

import com.career.model.Question;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByMockTestIdOrderByOrderIndexAsc(Long mockTestId);
}