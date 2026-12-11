package com.nova.backend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.nova.backend.entity.Skill;
import com.nova.backend.entity.SkillGapAnalysis;
import com.nova.backend.entity.UserSkill;
import com.nova.backend.repository.SkillGapAnalysisRepository;
import com.nova.backend.repository.SkillRepository;
import com.nova.backend.repository.UserSkillRepository;

@Service
public class SkillGapAnalysisService {

    private final SkillGapAnalysisRepository skillGapAnalysisRepository;
    private final UserSkillRepository userSkillRepository;
    private final SkillRepository skillRepository;


    public SkillGapAnalysisService(
            SkillGapAnalysisRepository skillGapAnalysisRepository,
            UserSkillRepository userSkillRepository,
            SkillRepository skillRepository
    ) {
        this.skillGapAnalysisRepository = skillGapAnalysisRepository;
        this.userSkillRepository = userSkillRepository;
        this.skillRepository = skillRepository;
    }


    public SkillGapAnalysis saveAnalysis(SkillGapAnalysis analysis) {

        if (analysis == null) {
            throw new IllegalArgumentException("Analysis cannot be null");
        }

        return skillGapAnalysisRepository.save(analysis);
    }


    public List<SkillGapAnalysis> getUserAnalysis(Long userId) {

        return skillGapAnalysisRepository.findByUserId(userId);
    }


    public void deleteAnalysis(Long id) {

        if (id == null) {
            throw new IllegalArgumentException("Analysis id cannot be null");
        }

        skillGapAnalysisRepository.deleteById(id);
    }


    // AI Skill Gap Analyzer Logic
    public SkillGapAnalysis analyzeSkillGap(
            Long userId,
            String careerGoal
    ) {

        List<UserSkill> userSkills =
                userSkillRepository.findByUserId(userId);


        List<String> currentSkills = new ArrayList<>();


        for (UserSkill userSkill : userSkills) {

            Long skillId = userSkill.getSkillId();

            if (skillId != null) {

                Skill skill = skillRepository
                        .findById(skillId)
                        .orElse(null);

                if (skill != null) {
                    currentSkills.add(skill.getSkillName());
                }
            }
        }


        // Get required skills from CareerSkillMapping
        List<String> requiredSkills =
                CareerSkillMapping.getRequiredSkills(careerGoal);


        // Find missing skills
        List<String> missingSkills = new ArrayList<>();


        for (String skill : requiredSkills) {

            if (!currentSkills.contains(skill)) {
                missingSkills.add(skill);
            }
        }


        SkillGapAnalysis analysis = new SkillGapAnalysis();

        analysis.setUserId(userId);
        analysis.setCareerGoal(careerGoal);


        analysis.setMissingSkills(
                String.join(", ", missingSkills)
        );


        if (missingSkills.isEmpty()) {

            analysis.setRecommendation(
                    "Great! You already have all required skills for "
                    + careerGoal + " role."
            );

        } else {

            StringBuilder recommendation = new StringBuilder();

            recommendation.append(
                    "You are targeting "
                    + careerGoal
                    + " role.\n\n"
            );

            recommendation.append(
                    "Learning recommendations:\n"
            );


            for (String skill : missingSkills) {

                recommendation.append("- ")
                        .append(skill)
                        .append(": ")
                        .append(SkillLearningGuide.getGuide(skill))
                        .append("\n");
            }


            analysis.setRecommendation(
                    recommendation.toString()
            );
        }


        return skillGapAnalysisRepository.save(analysis);
    }
}