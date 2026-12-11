package com.nova.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nova.backend.entity.InterviewQuestion;

@Repository
public interface InterviewQuestionRepository
        extends JpaRepository<InterviewQuestion, Long> {

    // Existing methods retained
    List<InterviewQuestion> findByCategory(String category);

    List<InterviewQuestion> findByDifficulty(String difficulty);

    // Search by target job role
    List<InterviewQuestion> findByRoleIgnoreCase(String role);

    // Search by role and difficulty
    List<InterviewQuestion> findByRoleIgnoreCaseAndDifficultyIgnoreCase(
            String role,
            String difficulty
    );

    // Search by role and difficulty in a predictable order
    List<InterviewQuestion> findByRoleIgnoreCaseAndDifficultyIgnoreCaseOrderByIdAsc(
            String role,
            String difficulty
    );
}