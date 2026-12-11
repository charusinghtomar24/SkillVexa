package com.nova.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nova.backend.dto.UserResponse;
import com.nova.backend.entity.AIChatHistory;
import com.nova.backend.entity.CareerRoadmap;
import com.nova.backend.entity.InterviewQuestion;
import com.nova.backend.entity.Resume;
import com.nova.backend.entity.ResumeAnalysis;
import com.nova.backend.entity.Skill;
import com.nova.backend.entity.SkillGapAnalysis;
import com.nova.backend.service.AdminService;


@RestController
@RequestMapping("/admin")
public class AdminController {


    private final AdminService adminService;


    public AdminController(
            AdminService adminService
    ) {

        this.adminService = adminService;
    }



    // Get all users
    @GetMapping("/users")
    public List<UserResponse> getAllUsers() {

        return adminService.getAllUsers();
    }



    // Get all skills
    @GetMapping("/skills")
    public List<Skill> getAllSkills() {

        return adminService.getAllSkills();
    }



    // Get all career roadmaps
    @GetMapping("/roadmaps")
    public List<CareerRoadmap> getAllRoadmaps() {

        return adminService.getAllRoadmaps();
    }



    // Get all interview questions
    @GetMapping("/interview-questions")
    public List<InterviewQuestion> getAllInterviewQuestions() {

        return adminService.getAllInterviewQuestions();
    }



    // Get all resumes
    @GetMapping("/resumes")
    public List<Resume> getAllResumes() {

        return adminService.getAllResumes();
    }



    // Get all resume analysis
    @GetMapping("/resume-analysis")
    public List<ResumeAnalysis> getAllResumeAnalysis() {

        return adminService.getAllResumeAnalysis();
    }



    // Get all skill gap analysis
    @GetMapping("/skill-gap-analysis")
    public List<SkillGapAnalysis> getAllSkillGapAnalysis() {

        return adminService.getAllSkillGapAnalysis();
    }



    // Get all AI chat history
    @GetMapping("/chat-history")
    public List<AIChatHistory> getAllChatHistory() {

        return adminService.getAllChatHistory();
    }

}