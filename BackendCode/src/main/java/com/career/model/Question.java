package com.career.model;

import org.hibernate.annotations.JdbcTypeCode;

import com.career.enums.QuestionType;

import jakarta.persistence.*;
import lombok.*;
@Entity
@Table(name = "questions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private QuestionType type;

    @Lob
    @JdbcTypeCode(java.sql.Types.LONGVARCHAR)
    private String questionText;

    @Lob
    @JdbcTypeCode(java.sql.Types.LONGVARCHAR)
    private String optionsJson;

    @Lob
    @JdbcTypeCode(java.sql.Types.LONGVARCHAR)
    private String correctAnswer;

    private Integer orderIndex;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mock_test_id")
    private MockTest mockTest;
}