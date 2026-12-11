package com.nova.backend.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nova.backend.entity.Education;
import com.nova.backend.service.EducationService;

@RestController
@RequestMapping("/education")
public class EducationController {

    private final EducationService educationService;

    public EducationController(EducationService educationService) {
        this.educationService = educationService;
    }

    @PostMapping
    public Education addEducation(
            @RequestBody Education education,
            Authentication authentication
    ) {

        String email = authentication.getName();

        return educationService.saveEducation(
                education,
                email
        );
    }

    @GetMapping
    public List<Education> getUserEducation(
            Authentication authentication
    ) {

        String email = authentication.getName();

        return educationService.getUserEducation(email);
    }

    @PutMapping("/{id}")
    public Education updateEducation(
            @PathVariable Long id,
            @RequestBody Education education,
            Authentication authentication
    ) {

        String email = authentication.getName();

        return educationService.updateEducation(
                id,
                education,
                email
        );
    }

    @DeleteMapping("/{id}")
    public void deleteEducation(
            @PathVariable Long id,
            Authentication authentication
    ) {

        String email = authentication.getName();

        educationService.deleteEducation(
                id,
                email
        );
    }
}