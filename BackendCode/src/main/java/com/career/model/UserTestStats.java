package com.career.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_test_stats")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserTestStats {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    private Integer totalTestsTaken;
    private Integer totalTestsCompleted;
    private Integer totalTestsAbandoned;

    private Double averageScore;    // across all completed tests
    private Double bestScore;
    private Double latestScore;
}