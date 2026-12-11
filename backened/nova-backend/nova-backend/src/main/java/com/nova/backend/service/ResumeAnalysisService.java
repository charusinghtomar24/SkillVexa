package com.nova.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.nova.backend.entity.ResumeAnalysis;
import com.nova.backend.repository.ResumeAnalysisRepository;

@Service
public class ResumeAnalysisService {


    private final ResumeAnalysisRepository resumeAnalysisRepository;


    public ResumeAnalysisService(
            ResumeAnalysisRepository resumeAnalysisRepository
    ) {

        this.resumeAnalysisRepository = resumeAnalysisRepository;
    }



    public ResumeAnalysis saveAnalysis(
            ResumeAnalysis analysis
    ) {

        if (analysis == null) {

            throw new IllegalArgumentException(
                    "Analysis cannot be null"
            );
        }


        System.out.println("Saving analysis...");
        System.out.println("Resume ID: " + analysis.getResumeId());
        System.out.println("User ID: " + analysis.getUserId());


        return resumeAnalysisRepository.save(analysis);
    }



    public List<ResumeAnalysis> getUserAnalysis(
            Long userId
    ) {

        return resumeAnalysisRepository.findByUserId(userId);
    }



    public ResumeAnalysis getResumeAnalysis(
            Long resumeId
    ) {


        List<ResumeAnalysis> analysis =
                resumeAnalysisRepository.findByResumeId(resumeId);



        if (analysis.isEmpty()) {

            throw new RuntimeException(
                    "No analysis found for resume id: " + resumeId
            );
        }



        return analysis.get(
                analysis.size() - 1
        );
    }

}