package com.nova.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "skills")
public class Skill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "skill_id")
    private Long id;

    @Column(name = "skill_name", nullable = false)
    private String skillName;

    private String category;

    private String proficiency;


    // ================================
    // User Relationship
    // ================================

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;


    // ================================
    // Constructor
    // ================================

    public Skill() {
    }


    // ================================
    // Getters
    // ================================

    public Long getId() {
        return id;
    }

    public String getSkillName() {
        return skillName;
    }

    public String getCategory() {
        return category;
    }

    public String getProficiency() {
        return proficiency;
    }

    public User getUser() {
        return user;
    }


    // ================================
    // Setters
    // ================================

    public void setSkillName(String skillName) {
        this.skillName = skillName;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public void setProficiency(String proficiency) {
        this.proficiency = proficiency;
    }

    public void setUser(User user) {
        this.user = user;
    }
}