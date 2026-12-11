package com.nova.backend.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "resume_analysis")
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "analysis_id")
    private Long id;

    @Column(name = "resume_id", nullable = false)
    private Long resumeId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "target_role", nullable = false)
    private String targetRole;

    @Column(name = "job_description", columnDefinition = "TEXT")
    private String jobDescription;

    @Column(name = "matched_skills", columnDefinition = "TEXT")
    private String matchedSkills;

    @Column(name = "missing_skills", columnDefinition = "TEXT")
    private String missingSkills;

    @Column(columnDefinition = "TEXT")
    private String strengths;

    @Column(columnDefinition = "TEXT")
    private String suggestions;

    private Integer matchScore;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;


    public ResumeAnalysis() {
    }


    public Long getId() {
        return id;
    }


    public Long getResumeId() {
        return resumeId;
    }


    public Long getUserId() {
        return userId;
    }


    public String getTargetRole() {
        return targetRole;
    }


    public String getJobDescription() {
        return jobDescription;
    }


    public String getMatchedSkills() {
        return matchedSkills;
    }


    public String getMissingSkills() {
        return missingSkills;
    }


    public String getStrengths() {
        return strengths;
    }


    public String getSuggestions() {
        return suggestions;
    }


    public Integer getMatchScore() {
        return matchScore;
    }


    public LocalDateTime getCreatedAt() {
        return createdAt;
    }


    public void setResumeId(Long resumeId) {
        this.resumeId = resumeId;
    }


    public void setUserId(Long userId) {
        this.userId = userId;
    }


    public void setTargetRole(String targetRole) {
        this.targetRole = targetRole;
    }


    public void setJobDescription(String jobDescription) {
        this.jobDescription = jobDescription;
    }


    public void setMatchedSkills(String matchedSkills) {
        this.matchedSkills = matchedSkills;
    }


    public void setMissingSkills(String missingSkills) {
        this.missingSkills = missingSkills;
    }


    public void setStrengths(String strengths) {
        this.strengths = strengths;
    }


    public void setSuggestions(String suggestions) {
        this.suggestions = suggestions;
    }


    public void setMatchScore(Integer matchScore) {
        this.matchScore = matchScore;
    }
}