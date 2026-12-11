package com.nova.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nova.backend.entity.ResumeAnalysis;

@Repository
public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, Long> {

    List<ResumeAnalysis> findByUserId(Long userId);

    List<ResumeAnalysis> findByResumeId(Long resumeId);
    void deleteByUserId(Long userId);

}