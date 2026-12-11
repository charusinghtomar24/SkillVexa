package com.nova.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.nova.backend.entity.Education;
import com.nova.backend.entity.User;
import com.nova.backend.repository.EducationRepository;
import com.nova.backend.repository.UserRepository;

@Service
public class EducationService {

    private final EducationRepository educationRepository;
    private final UserRepository userRepository;


    public EducationService(
            EducationRepository educationRepository,
            UserRepository userRepository
    ) {
        this.educationRepository = educationRepository;
        this.userRepository = userRepository;
    }


    public Education saveEducation(Education education, String email) {

        if (education == null) {
            throw new IllegalArgumentException("Education cannot be null");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        education.setUserId(user.getId());

        return educationRepository.save(education);
    }


    public List<Education> getUserEducation(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        return educationRepository.findByUserId(user.getId());
    }


    public Education updateEducation(
            Long id,
            Education updatedEducation,
            String email
    ) {

        if (id == null) {
            throw new IllegalArgumentException("Education id cannot be null");
        }

        if (updatedEducation == null) {
            throw new IllegalArgumentException("Education cannot be null");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        Education existingEducation =
                educationRepository.findByIdAndUserId(id, user.getId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Education not found or does not belong to user"
                                )
                        );

        existingEducation.setDegree(updatedEducation.getDegree());
        existingEducation.setCollegeName(updatedEducation.getCollegeName());
        existingEducation.setStartYear(updatedEducation.getStartYear());
        existingEducation.setEndYear(updatedEducation.getEndYear());
        existingEducation.setPercentage(updatedEducation.getPercentage());

        return educationRepository.save(existingEducation);
    }


    public void deleteEducation(Long id, String email) {

        if (id == null) {
            throw new IllegalArgumentException("Education id cannot be null");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        Education education =
                educationRepository.findByIdAndUserId(id, user.getId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Education not found or does not belong to user"
                                )
                        );

        educationRepository.delete(education);
    }
}