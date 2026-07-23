package com.career.repository;

import com.career.model.Evaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface EvaluationRepository extends JpaRepository<Evaluation, Long> {
	
	
    Optional<Evaluation> findByMockTestId(Long mockTestId);

    @Query("SELECT AVG(e.overallScore) FROM Evaluation e WHERE e.mockTest.user.id = :userId AND e.mockTest.status = 'COMPLETED'")
    Double findAverageScoreByUserId(@Param("userId") Long userId);

    @Query("SELECT MAX(e.overallScore) FROM Evaluation e WHERE e.mockTest.user.id = :userId AND e.mockTest.status = 'COMPLETED'")
    Double findBestScoreByUserId(@Param("userId") Long userId);
}