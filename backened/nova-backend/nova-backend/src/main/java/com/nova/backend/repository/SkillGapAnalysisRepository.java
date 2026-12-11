package com.nova.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nova.backend.entity.SkillGapAnalysis;

public interface SkillGapAnalysisRepository extends JpaRepository<SkillGapAnalysis, Long> {

    List<SkillGapAnalysis> findByUserId(Long userId);
void deleteByUserId(Long userId);
}