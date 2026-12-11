package com.nova.backend.controller;

import java.io.IOException;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nova.backend.entity.ResumeAnalysis;
import com.nova.backend.service.PdfTextExtractorService;
import com.nova.backend.service.ResumeAnalysisService;
import com.nova.backend.service.ResumeAnalyzerService;
import com.nova.backend.service.ResumeAnalyzerService.ResumeAnalyzerResult;

@RestController
@RequestMapping("/analyze")
public class ResumeAnalyzerController {

    private final PdfTextExtractorService pdfTextExtractorService;
    private final ResumeAnalyzerService resumeAnalyzerService;
    private final ResumeAnalysisService resumeAnalysisService;

    public ResumeAnalyzerController(
            PdfTextExtractorService pdfTextExtractorService,
            ResumeAnalyzerService resumeAnalyzerService,
            ResumeAnalysisService resumeAnalysisService
    ) {
        this.pdfTextExtractorService =
                pdfTextExtractorService;

        this.resumeAnalyzerService =
                resumeAnalyzerService;

        this.resumeAnalysisService =
                resumeAnalysisService;
    }


    @GetMapping("/resume")
    public ResumeAnalysis analyzeResume(

            @RequestParam String path,

            @RequestParam Long resumeId,

            @RequestParam Long userId,

            @RequestParam String targetRole,

            @RequestParam(required = false)
            String jobDescription

    ) throws IOException {

        String resumeText =
                pdfTextExtractorService.extractText(path);


        ResumeAnalyzerResult result =
                resumeAnalyzerService.analyze(
                        resumeText,
                        targetRole,
                        jobDescription
                );


        ResumeAnalysis analysis =
                new ResumeAnalysis();


        analysis.setResumeId(resumeId);

        analysis.setUserId(userId);

        analysis.setTargetRole(targetRole);

        analysis.setJobDescription(jobDescription);


        analysis.setMatchedSkills(
                String.join(
                        ", ",
                        result.getMatchedSkills()
                )
        );


        analysis.setMissingSkills(
                String.join(
                        ", ",
                        result.getMissingSkills()
                )
        );


        analysis.setStrengths(
                result.getStrengths()
        );


        analysis.setSuggestions(
                result.getSuggestions()
        );


        analysis.setMatchScore(
                result.getMatchScore()
        );


        return resumeAnalysisService.saveAnalysis(
                analysis
        );
    }
}