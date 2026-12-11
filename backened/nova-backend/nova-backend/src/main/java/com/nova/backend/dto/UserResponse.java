package com.nova.backend.dto;

public class UserResponse {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String careerGoal;


    public UserResponse(
            Long id,
            String name,
            String email,
            String phone,
            String careerGoal
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.careerGoal = careerGoal;
    }


    public Long getId() {
        return id;
    }


    public String getName() {
        return name;
    }


    public String getEmail() {
        return email;
    }


    public String getPhone() {
        return phone;
    }


    public String getCareerGoal() {
        return careerGoal;
    }
}