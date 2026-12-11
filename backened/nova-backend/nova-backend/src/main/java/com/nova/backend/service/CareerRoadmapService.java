package com.nova.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nova.backend.entity.CareerRoadmap;
import com.nova.backend.repository.CareerRoadmapRepository;

@Service
public class CareerRoadmapService {

    private final CareerRoadmapRepository careerRoadmapRepository;

    public CareerRoadmapService(
            CareerRoadmapRepository careerRoadmapRepository) {

        this.careerRoadmapRepository = careerRoadmapRepository;
    }

    @Transactional
    public CareerRoadmap createRoadmap(CareerRoadmap roadmap) {

        if (roadmap == null) {
            throw new IllegalArgumentException(
                "Roadmap cannot be null."
            );
        }

        if (roadmap.getUserId() == null) {
            throw new IllegalArgumentException(
                "User ID is required."
            );
        }

        if (roadmap.getCareerGoal() == null
                || roadmap.getCareerGoal().trim().isEmpty()) {

            throw new IllegalArgumentException(
                "Please enter a career goal."
            );
        }

        roadmap.setCareerGoal(roadmap.getCareerGoal().trim());

        List<String> roadmapSteps =
            CareerRoadmapMapping.getRoadmap(
                roadmap.getCareerGoal()
            );

        roadmap.setRoadmapContent(
            String.join("\n", roadmapSteps)
        );

        return careerRoadmapRepository.save(roadmap);
    }

    @Transactional(readOnly = true)
    public List<CareerRoadmap> getUserRoadmaps(Long userId) {

        if (userId == null) {
            throw new IllegalArgumentException(
                "User ID is required."
            );
        }

        return careerRoadmapRepository.findByUserId(userId);
    }

    @Transactional(readOnly = true)
    public CareerRoadmap getRoadmapById(Long id) {

        if (id == null) {
            return null;
        }

        return careerRoadmapRepository.findById(id).orElse(null);
    }

    @Transactional
    public void deleteRoadmap(Long id) {

        if (id == null
                || !careerRoadmapRepository.existsById(id)) {

            throw new IllegalArgumentException(
                "Roadmap not found."
            );
        }

        careerRoadmapRepository.deleteById(id);
    }
}