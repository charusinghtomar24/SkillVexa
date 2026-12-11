package com.nova.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.nova.backend.dto.UserResponse;

import com.nova.backend.entity.AIChatHistory;
import com.nova.backend.entity.CareerRoadmap;
import com.nova.backend.entity.InterviewQuestion;
import com.nova.backend.entity.Resume;
import com.nova.backend.entity.ResumeAnalysis;
import com.nova.backend.entity.Skill;
import com.nova.backend.entity.SkillGapAnalysis;

import com.nova.backend.repository.AIChatHistoryRepository;
import com.nova.backend.repository.CareerRoadmapRepository;
import com.nova.backend.repository.InterviewQuestionRepository;
import com.nova.backend.repository.ResumeAnalysisRepository;
import com.nova.backend.repository.ResumeRepository;
import com.nova.backend.repository.SkillGapAnalysisRepository;
import com.nova.backend.repository.SkillRepository;
import com.nova.backend.repository.UserRepository;


@Service
public class AdminService {

    private final UserRepository userRepository;

    private final SkillRepository skillRepository;

    private final CareerRoadmapRepository careerRoadmapRepository;

    private final InterviewQuestionRepository interviewQuestionRepository;

    private final ResumeRepository resumeRepository;

    private final ResumeAnalysisRepository resumeAnalysisRepository;

    private final SkillGapAnalysisRepository skillGapAnalysisRepository;

    private final AIChatHistoryRepository aiChatHistoryRepository;


    public AdminService(
            UserRepository userRepository,
            SkillRepository skillRepository,
            CareerRoadmapRepository careerRoadmapRepository,
            InterviewQuestionRepository interviewQuestionRepository,
            ResumeRepository resumeRepository,
            ResumeAnalysisRepository resumeAnalysisRepository,
            SkillGapAnalysisRepository skillGapAnalysisRepository,
            AIChatHistoryRepository aiChatHistoryRepository
    ) {

        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
        this.careerRoadmapRepository = careerRoadmapRepository;
        this.interviewQuestionRepository = interviewQuestionRepository;
        this.resumeRepository = resumeRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.skillGapAnalysisRepository = skillGapAnalysisRepository;
        this.aiChatHistoryRepository = aiChatHistoryRepository;
    }


    public List<UserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(user -> new UserResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getPhone(),
                        user.getCareerGoal()
                ))
                .toList();
    }


    public List<Skill> getAllSkills() {

        return skillRepository.findAll();
    }


    public List<CareerRoadmap> getAllRoadmaps() {

        return careerRoadmapRepository.findAll();
    }


    public List<InterviewQuestion> getAllInterviewQuestions() {

        return interviewQuestionRepository.findAll();
    }


    public List<Resume> getAllResumes() {

        return resumeRepository.findAll();
    }


    public List<ResumeAnalysis> getAllResumeAnalysis() {

        return resumeAnalysisRepository.findAll();
    }


    public List<SkillGapAnalysis> getAllSkillGapAnalysis() {

        return skillGapAnalysisRepository.findAll();
    }


    public List<AIChatHistory> getAllChatHistory() {

        return aiChatHistoryRepository.findAll();
    }
}