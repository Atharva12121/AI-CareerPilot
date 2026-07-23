package com.career.service;

import com.career.dto.TestStatsDto;
import com.career.repository.EvaluationRepository;
import com.career.repository.MockTestRepository;
import com.career.enums.TestStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class TestStatsService {

    @Autowired private EvaluationRepository evaluationRepository;
    @Autowired private MockTestRepository mockTestRepository;

    public TestStatsDto getStatsForUser(Long userId) {
        Double avg = evaluationRepository.findAverageScoreByUserId(userId);
        Double best = evaluationRepository.findBestScoreByUserId(userId);
        int totalCompleted = mockTestRepository.findByUserIdOrderByStartedAtDesc(userId).size();

        return new TestStatsDto(avg, best, totalCompleted);
    }
}