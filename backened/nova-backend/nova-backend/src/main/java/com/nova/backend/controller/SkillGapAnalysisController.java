package com.nova.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.nova.backend.entity.SkillGapAnalysis;
import com.nova.backend.service.SkillGapAnalysisService;

@RestController
@RequestMapping("/skill-gap")
public class SkillGapAnalysisController {

    private final SkillGapAnalysisService skillGapAnalysisService;


    public SkillGapAnalysisController(
            SkillGapAnalysisService skillGapAnalysisService
    ) {
        this.skillGapAnalysisService = skillGapAnalysisService;
    }


    @PostMapping
    public SkillGapAnalysis addAnalysis(
            @RequestBody SkillGapAnalysis analysis
    ) {

        return skillGapAnalysisService.saveAnalysis(analysis);
    }


    @PostMapping("/analyze")
    public SkillGapAnalysis analyzeSkillGap(
            @RequestBody SkillGapAnalysis analysis
    ) {

        return skillGapAnalysisService.analyzeSkillGap(
                analysis.getUserId(),
                analysis.getCareerGoal()
        );
    }


    @GetMapping("/user/{userId}")
    public List<SkillGapAnalysis> getUserAnalysis(
            @PathVariable Long userId
    ) {

        return skillGapAnalysisService.getUserAnalysis(userId);
    }


    @DeleteMapping("/{id}")
    public String deleteAnalysis(
            @PathVariable Long id
    ) {

        skillGapAnalysisService.deleteAnalysis(id);

        return "Skill gap analysis deleted successfully";
    }
}