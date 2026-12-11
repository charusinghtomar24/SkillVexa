package com.nova.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "user_skills")
public class UserSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_skill_id")
    private Long id;


    @Column(name = "user_id", nullable = false)
    private Long userId;


    @Column(name = "skill_id", nullable = false)
    private Long skillId;


    private String proficiency;


    public UserSkill() {
    }


    public Long getId() {
        return id;
    }


    public Long getUserId() {
        return userId;
    }


    public Long getSkillId() {
        return skillId;
    }


    public String getProficiency() {
        return proficiency;
    }


    public void setUserId(Long userId) {
        this.userId = userId;
    }


    public void setSkillId(Long skillId) {
        this.skillId = skillId;
    }


    public void setProficiency(String proficiency) {
        this.proficiency = proficiency;
    }
}