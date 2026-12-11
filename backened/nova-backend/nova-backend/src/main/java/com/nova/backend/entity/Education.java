package com.nova.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "education")
public class Education {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "education_id")
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String degree;

    @Column(name = "college_name")
    private String collegeName;

    @Column(name = "start_year")
    private Integer startYear;

    @Column(name = "end_year")
    private Integer endYear;

    private Double percentage;


    public Education() {
    }


    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public String getDegree() {
        return degree;
    }

    public String getCollegeName() {
        return collegeName;
    }

    public Integer getStartYear() {
        return startYear;
    }

    public Integer getEndYear() {
        return endYear;
    }

    public Double getPercentage() {
        return percentage;
    }


    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public void setDegree(String degree) {
        this.degree = degree;
    }

    public void setCollegeName(String collegeName) {
        this.collegeName = collegeName;
    }

    public void setStartYear(Integer startYear) {
        this.startYear = startYear;
    }

    public void setEndYear(Integer endYear) {
        this.endYear = endYear;
    }

    public void setPercentage(Double percentage) {
        this.percentage = percentage;
    }
}