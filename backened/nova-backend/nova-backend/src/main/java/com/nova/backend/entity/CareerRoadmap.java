package com.nova.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "career_roadmap")
public class CareerRoadmap {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "roadmap_id")
    private Long id;


    @Column(name = "user_id", nullable = false)
    private Long userId;


    @Column(name = "career_goal", nullable = false)
    private String careerGoal;


    @Column(name = "roadmap_content", columnDefinition = "TEXT")
    private String roadmapContent;


    @Column(name = "created_at")
    private LocalDateTime createdAt;


    public CareerRoadmap() {
    }


    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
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


    public String getRoadmapContent() {
        return roadmapContent;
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


    public void setRoadmapContent(String roadmapContent) {
        this.roadmapContent = roadmapContent;
    }


    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}