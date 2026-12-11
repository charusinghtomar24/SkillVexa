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

import com.nova.backend.entity.UserSkill;
import com.nova.backend.service.UserSkillService;

@RestController
@RequestMapping("/user-skills")
public class UserSkillController {

    private final UserSkillService userSkillService;


    public UserSkillController(UserSkillService userSkillService) {
        this.userSkillService = userSkillService;
    }


    @PostMapping
    public UserSkill addUserSkill(
            @RequestBody UserSkill userSkill,
            Authentication authentication
    ) {

        String email = authentication.getName();

        return userSkillService.saveUserSkill(
                userSkill,
                email
        );
    }


    @GetMapping
    public List<UserSkill> getUserSkills(
            Authentication authentication
    ) {

        String email = authentication.getName();

        return userSkillService.getUserSkills(email);
    }


    @PutMapping("/{id}")
    public UserSkill updateUserSkill(
            @PathVariable Long id,
            @RequestBody UserSkill userSkill,
            Authentication authentication
    ) {

        String email = authentication.getName();

        return userSkillService.updateUserSkill(
                id,
                userSkill,
                email
        );
    }


    @DeleteMapping("/{id}")
    public String deleteUserSkill(
            @PathVariable Long id,
            Authentication authentication
    ) {

        String email = authentication.getName();

        userSkillService.deleteUserSkill(
                id,
                email
        );

        return "User skill deleted successfully";
    }
}