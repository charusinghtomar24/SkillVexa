package com.nova.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.nova.backend.entity.Skill;
import com.nova.backend.entity.User;
import com.nova.backend.entity.UserSkill;
import com.nova.backend.repository.SkillRepository;
import com.nova.backend.repository.UserRepository;
import com.nova.backend.repository.UserSkillRepository;

@Service
public class UserSkillService {

    private final UserSkillRepository userSkillRepository;
    private final UserRepository userRepository;
    private final SkillRepository skillRepository;


    public UserSkillService(
            UserSkillRepository userSkillRepository,
            UserRepository userRepository,
            SkillRepository skillRepository
    ) {
        this.userSkillRepository = userSkillRepository;
        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
    }


    public UserSkill saveUserSkill(
            UserSkill userSkill,
            String email
    ) {

        if (userSkill == null) {
            throw new IllegalArgumentException("User skill cannot be null");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        Skill skill = skillRepository.findById(userSkill.getSkillId())
                .orElseThrow(() ->
                        new RuntimeException("Skill not found")
                );

        userSkill.setUserId(user.getId());

        return userSkillRepository.save(userSkill);
    }


    public List<UserSkill> getUserSkills(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        return userSkillRepository.findByUserId(user.getId());
    }


    public UserSkill updateUserSkill(
            Long id,
            UserSkill updatedUserSkill,
            String email
    ) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "User skill id cannot be null"
            );
        }

        if (updatedUserSkill == null) {
            throw new IllegalArgumentException(
                    "User skill cannot be null"
            );
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        UserSkill existingUserSkill =
                userSkillRepository.findByIdAndUserId(
                        id,
                        user.getId()
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "User skill not found or does not belong to user"
                        )
                );

        if (updatedUserSkill.getSkillId() != null) {

            skillRepository.findById(
                    updatedUserSkill.getSkillId()
            )
            .orElseThrow(() ->
                    new RuntimeException("Skill not found")
            );

            existingUserSkill.setSkillId(
                    updatedUserSkill.getSkillId()
            );
        }

        existingUserSkill.setProficiency(
                updatedUserSkill.getProficiency()
        );

        return userSkillRepository.save(existingUserSkill);
    }


    public void deleteUserSkill(
            Long id,
            String email
    ) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "User skill id cannot be null"
            );
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        UserSkill userSkill =
                userSkillRepository.findByIdAndUserId(
                        id,
                        user.getId()
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "User skill not found or does not belong to user"
                        )
                );

        userSkillRepository.delete(userSkill);
    }
}