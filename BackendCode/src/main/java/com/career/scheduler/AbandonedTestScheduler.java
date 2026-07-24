package com.career.scheduler;

import com.career.model.MockTest;
import com.career.enums.TestStatus;
import com.career.repository.MockTestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.Instant;
import java.util.List;

@Component
public class AbandonedTestScheduler {

    @Autowired
    private MockTestRepository mockTestRepository;

    @Scheduled(fixedRate = 300000) // every 5 minutes
    public void markAbandonedTests() {
        List<MockTest> inProgress = mockTestRepository
                .findByStatusAndStartedAtBefore(TestStatus.IN_PROGRESS, Instant.now().minusSeconds(3 * 3600));

        for (MockTest test : inProgress) {
            Instant deadline = test.getStartedAt().plusSeconds(test.getDuration() * 60L);
            if (Instant.now().isAfter(deadline)) {
                test.setStatus(TestStatus.ABANDONED);
                test.setCompleted(false);
                mockTestRepository.save(test);
            }
        }
    }
}