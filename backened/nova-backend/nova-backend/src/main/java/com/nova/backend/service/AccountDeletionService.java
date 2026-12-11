package com.nova.backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nova.backend.entity.Resume;
import com.nova.backend.entity.User;
import com.nova.backend.repository.AIChatHistoryRepository;
import com.nova.backend.repository.CareerRoadmapRepository;
import com.nova.backend.repository.EducationRepository;
import com.nova.backend.repository.NotificationPreferenceRepository;
import com.nova.backend.repository.ResumeAnalysisRepository;
import com.nova.backend.repository.ResumeRepository;
import com.nova.backend.repository.SkillGapAnalysisRepository;
import com.nova.backend.repository.SkillRepository;
import com.nova.backend.repository.UserRepository;
import com.nova.backend.repository.UserSkillRepository;

@Service
public class AccountDeletionService {

    private final UserRepository userRepository;
    private final UserSkillRepository userSkillRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final SkillGapAnalysisRepository skillGapAnalysisRepository;
    private final CareerRoadmapRepository careerRoadmapRepository;
    private final AIChatHistoryRepository aiChatHistoryRepository;
    private final EducationRepository educationRepository;
    private final SkillRepository skillRepository;
    private final NotificationPreferenceRepository notificationPreferenceRepository;

    public AccountDeletionService(
            UserRepository userRepository,
            UserSkillRepository userSkillRepository,
            ResumeRepository resumeRepository,
            ResumeAnalysisRepository resumeAnalysisRepository,
            SkillGapAnalysisRepository skillGapAnalysisRepository,
            CareerRoadmapRepository careerRoadmapRepository,
            AIChatHistoryRepository aiChatHistoryRepository,
            EducationRepository educationRepository,
            SkillRepository skillRepository,
            NotificationPreferenceRepository notificationPreferenceRepository
    ) {
        this.userRepository = userRepository;
        this.userSkillRepository = userSkillRepository;
        this.resumeRepository = resumeRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.skillGapAnalysisRepository = skillGapAnalysisRepository;
        this.careerRoadmapRepository = careerRoadmapRepository;
        this.aiChatHistoryRepository = aiChatHistoryRepository;
        this.educationRepository = educationRepository;
        this.skillRepository = skillRepository;
        this.notificationPreferenceRepository = notificationPreferenceRepository;
    }

    @Transactional
public void deleteAccountData(String email) {
    List<String> resumePaths = deleteAccountDatabaseRecords(email);
    deleteResumeFiles(resumePaths);
}

    @Transactional
    protected List<String> deleteAccountDatabaseRecords(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found.")
                );

        Long userId = user.getId();

        // Collect this user's resume paths.
        List<Resume> userResumes = resumeRepository.findByUserId(userId);

        Set<String> otherUsersResumePaths = new HashSet<>();

        // Protect files that are still referenced by another user's resume.
        for (Resume resume : resumeRepository.findAll()) {
            if (!userId.equals(resume.getUserId())
                    && resume.getFilePath() != null
                    && !resume.getFilePath().isBlank()) {

                otherUsersResumePaths.add(
                        normalizePath(resume.getFilePath())
                );
            }
        }

        List<String> pathsToDelete = new ArrayList<>();

        for (Resume resume : userResumes) {
            String filePath = resume.getFilePath();

            if (filePath != null && !filePath.isBlank()) {
                String normalizedPath = normalizePath(filePath);

                if (!otherUsersResumePaths.contains(normalizedPath)) {
                    pathsToDelete.add(filePath);
                }
            }
        }

        // Delete dependent records before deleting the user.
        userSkillRepository.deleteByUserId(userId);

        resumeAnalysisRepository.deleteByUserId(userId);

        resumeRepository.deleteAll(userResumes);

        skillGapAnalysisRepository.deleteByUserId(userId);

        careerRoadmapRepository.deleteByUserId(userId);

        aiChatHistoryRepository.deleteByUserId(userId);

        educationRepository.deleteByUserId(userId);

        notificationPreferenceRepository.deleteByUser_Id(userId);

        // Skill has a relationship with User, so delete the user's skills first.
        skillRepository.deleteByUser(user);

        // Finally delete the account itself.
        userRepository.delete(user);

        return pathsToDelete;
    }

    private String normalizePath(String filePath) {
        return Paths.get(filePath)
                .toAbsolutePath()
                .normalize()
                .toString();
    }

    private void deleteResumeFiles(List<String> filePaths) {

        Path uploadRoot = Paths.get("uploads", "resumes")
                .toAbsolutePath()
                .normalize();

        for (String filePath : filePaths) {
            try {
                Path candidate = Paths.get(filePath)
                        .toAbsolutePath()
                        .normalize();

                // Never delete a path outside the resume upload directory.
                if (!candidate.startsWith(uploadRoot)
                        || candidate.equals(uploadRoot)) {
                    continue;
                }

                Files.deleteIfExists(candidate);

            } catch (IOException | RuntimeException exception) {
                // A failed file deletion should not undo a committed DB deletion.
                System.err.println(
                        "Could not delete resume file: " + filePath
                );
            }
        }
    }
}