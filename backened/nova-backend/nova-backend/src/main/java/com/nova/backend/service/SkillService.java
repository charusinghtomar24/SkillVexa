package com.nova.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.nova.backend.entity.Skill;
import com.nova.backend.entity.User;
import com.nova.backend.repository.SkillRepository;
import com.nova.backend.repository.UserRepository;

@Service
public class SkillService {

    private final SkillRepository skillRepository;
    private final UserRepository userRepository;


    public SkillService(
            SkillRepository skillRepository,
            UserRepository userRepository
    ) {
        this.skillRepository = skillRepository;
        this.userRepository = userRepository;
    }


    // ================================
    // ADD SKILL
    // ================================

    public Skill saveSkill(
            Skill skill,
            String email
    ) {

        if (skill == null) {
            throw new IllegalArgumentException(
                    "Skill cannot be null"
            );
        }

        User user =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                )
                        );

        skill.setUser(user);

        return skillRepository.save(skill);
    }


    // ================================
    // GET USER SKILLS
    // ================================

    public List<Skill> getUserSkills(
            String email
    ) {

        User user =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                )
                        );

        return skillRepository.findByUser(user);
    }


    // ================================
    // UPDATE SKILL
    // ================================

    public Skill updateSkill(
            Long id,
            Skill updatedSkill,
            String email
    ) {

        User user =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                )
                        );

        Skill existingSkill =
                skillRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Skill not found"
                                )
                        );

        if (!existingSkill.getUser().getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to update this skill"
            );
        }

        existingSkill.setSkillName(
                updatedSkill.getSkillName()
        );

        existingSkill.setCategory(
                updatedSkill.getCategory()
        );

        existingSkill.setProficiency(
                updatedSkill.getProficiency()
        );

        return skillRepository.save(existingSkill);
    }


    // ================================
    // DELETE SKILL
    // ================================

    public void deleteSkill(
            Long id,
            String email
    ) {

        User user =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                )
                        );

        Skill existingSkill =
                skillRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Skill not found"
                                )
                        );

        if (!existingSkill.getUser().getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to delete this skill"
            );
        }

        skillRepository.delete(existingSkill);
    }
}