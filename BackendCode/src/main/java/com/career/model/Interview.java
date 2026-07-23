//package com.career.model;
//
//
//import com.career.enums.ExperienceLevel;
//
//import jakarta.persistence.Column;
//import jakarta.persistence.Entity;
//import jakarta.persistence.EnumType;
//import jakarta.persistence.Enumerated;
//import jakarta.persistence.FetchType;
//import jakarta.persistence.GeneratedValue;
//import jakarta.persistence.GenerationType;
//import jakarta.persistence.Id;
//import jakarta.persistence.JoinColumn;
//import jakarta.persistence.Lob;
//import jakarta.persistence.ManyToOne;
//import jakarta.persistence.Table;
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Getter;
//import lombok.NoArgsConstructor;
//import lombok.Setter;
//
//@Entity
//@Table(name = "interviews")
//@Getter
//@Setter
//@NoArgsConstructor
//@AllArgsConstructor
//@Builder
//public class Interview {
//
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long id;
//
//    @Enumerated(EnumType.STRING)
//    @Column(nullable = false)
//    private ExperienceLevel experienceLevel;
//
//    // Current company (only for experienced users)
//    private String currentCompany;
//
//    // Current role (only for experienced users)
//    private String currentRole;
//
//    // Years of experience (0 for freshers)
//    private Integer experienceYears;
//
//    // Company the user is applying to
//    @Column(nullable = false)
//    private String targetCompany;
//
//    // Role the user is applying for
//    @Column(nullable = false)
//    private String targetRole;
//
//    // Optional Job Description
//    @Lob
//    private String jobDescription;
//
//    // Resume selected by the user
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "resume_id")
//    private Resume resume;
//
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "user_id", nullable = false)
//    private User user;
//
//}