package com.nova.backend.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.nova.backend.entity.Skill;
import com.nova.backend.service.SkillService;

@RestController
@RequestMapping("/skills")
public class SkillController {

    private final SkillService skillService;

    public SkillController(SkillService skillService) {
        this.skillService = skillService;
    }


    // ================================
    // ADD SKILL
    // ================================

    @PostMapping
    public Skill addSkill(
            @RequestBody Skill skill,
            Authentication authentication
    ) {

        String email = authentication.getName();

        return skillService.saveSkill(
                skill,
                email
        );
    }


    // ================================
    // GET USER SKILLS
    // ================================

    @GetMapping
    public List<Skill> getUserSkills(
            Authentication authentication
    ) {

        String email = authentication.getName();

        return skillService.getUserSkills(
                email
        );
    }


    // ================================
    // UPDATE SKILL
    // ================================

    @PutMapping("/{id}")
    public Skill updateSkill(
            @PathVariable Long id,
            @RequestBody Skill skill,
            Authentication authentication
    ) {

        String email = authentication.getName();

        return skillService.updateSkill(
                id,
                skill,
                email
        );
    }


    // ================================
    // DELETE SKILL
    // ================================

    @DeleteMapping("/{id}")
    public void deleteSkill(
            @PathVariable Long id,
            Authentication authentication
    ) {

        String email = authentication.getName();

        skillService.deleteSkill(
                id,
                email
        );
    }
}