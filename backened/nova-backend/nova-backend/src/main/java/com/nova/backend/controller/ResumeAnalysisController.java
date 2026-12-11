package com.nova.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nova.backend.entity.ResumeAnalysis;
import com.nova.backend.service.ResumeAnalysisService;


@RestController
@RequestMapping("/resume-analysis")
public class ResumeAnalysisController {


    private final ResumeAnalysisService resumeAnalysisService;


    public ResumeAnalysisController(
            ResumeAnalysisService resumeAnalysisService
    ) {

        this.resumeAnalysisService = resumeAnalysisService;
    }



    @PostMapping
    public ResumeAnalysis addAnalysis(
            @RequestBody ResumeAnalysis analysis
    ) {

        System.out.println("Resume Analysis API Hit");
        System.out.println("Resume ID: " + analysis.getResumeId());
        System.out.println("User ID: " + analysis.getUserId());


        return resumeAnalysisService.saveAnalysis(analysis);
    }



    @GetMapping("/user/{userId}")
    public List<ResumeAnalysis> getUserAnalysis(
            @PathVariable Long userId
    ) {

        return resumeAnalysisService.getUserAnalysis(userId);
    }



    @GetMapping("/resume/{resumeId}")
    public ResumeAnalysis getResumeAnalysis(
            @PathVariable Long resumeId
    ) {

        return resumeAnalysisService.getResumeAnalysis(resumeId);
    }

}