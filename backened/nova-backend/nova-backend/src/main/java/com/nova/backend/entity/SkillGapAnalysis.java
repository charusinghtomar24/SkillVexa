package com.nova.backend.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.*;

@Entity
@Table(name = "skill_gap_analysis")
public class SkillGapAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "gap_id")
    private Long id;


    @Column(name = "user_id", nullable = false)
    private Long userId;


    @Column(name = "career_goal", nullable = false)
    private String careerGoal;


    @Column(name = "missing_skills", columnDefinition = "TEXT")
    private String missingSkills;


    @Column(columnDefinition = "TEXT")
    private String recommendation;


    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;


    public SkillGapAnalysis() {
    }


    public Long getId() {
        return id;
    }


    public Long getUserId() {
        return userId;
    }


    public String getCareerGoal() {
        return careerGoal;
    }


    public String getMissingSkills() {
        return missingSkills;
    }


    public String getRecommendation() {
        return recommendation;
    }


    public LocalDateTime getCreatedAt() {
        return createdAt;
    }


    public void setUserId(Long userId) {
        this.userId = userId;
    }


    public void setCareerGoal(String careerGoal) {
        this.careerGoal = careerGoal;
    }


    public void setMissingSkills(String missingSkills) {
        this.missingSkills = missingSkills;
    }


    public void setRecommendation(String recommendation) {
        this.recommendation = recommendation;
    }
}