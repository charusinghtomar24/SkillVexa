package com.nova.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nova.backend.entity.Education;

@Repository
public interface EducationRepository extends JpaRepository<Education, Long> {

    List<Education> findByUserId(Long userId);

    Optional<Education> findByIdAndUserId(Long id, Long userId);
void deleteByUserId(Long userId);
}