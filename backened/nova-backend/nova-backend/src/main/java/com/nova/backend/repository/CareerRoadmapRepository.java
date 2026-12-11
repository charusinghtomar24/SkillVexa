package com.nova.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nova.backend.entity.CareerRoadmap;

public interface CareerRoadmapRepository extends JpaRepository<CareerRoadmap, Long> {

    List<CareerRoadmap> findByUserId(Long userId);
void deleteByUserId(Long userId);
}