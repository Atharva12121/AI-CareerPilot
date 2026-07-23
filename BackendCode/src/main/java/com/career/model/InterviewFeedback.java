//package com.career.model;
//
//import jakarta.persistence.Entity;
//import jakarta.persistence.GeneratedValue;
//import jakarta.persistence.GenerationType;
//import jakarta.persistence.Id;
//import jakarta.persistence.JoinColumn;
//import jakarta.persistence.Lob;
//import jakarta.persistence.OneToOne;
//
//@Entity
//public class InterviewFeedback {
//
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long id;
//
//    @Lob
//    private String communication;
//
//    @Lob
//    private String technicalKnowledge;
//
//    @Lob
//    private String confidence;
//
//    @Lob
//    private String overallFeedback;
//
//    @OneToOne
//    @JoinColumn(name = "interview_id")
//    private Interview interview;
//}
