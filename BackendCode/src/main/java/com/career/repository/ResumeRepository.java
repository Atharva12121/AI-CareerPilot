package com.career.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.career.model.Resume;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
	  List<Resume> findByUserIdOrderByUploadedAtDesc(Long userId);

	    Optional<Resume> findByIdAndUserId(Long id, Long userId);

	    boolean existsByIdAndUserId(Long id, Long userId);
}