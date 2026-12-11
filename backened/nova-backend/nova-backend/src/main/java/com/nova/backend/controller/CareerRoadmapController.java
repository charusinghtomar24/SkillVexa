package com.nova.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.nova.backend.entity.CareerRoadmap;
import com.nova.backend.service.CareerRoadmapService;

@RestController
@RequestMapping("/career-roadmap")
@CrossOrigin("*")
public class CareerRoadmapController {


    private final CareerRoadmapService careerRoadmapService;


    public CareerRoadmapController(
            CareerRoadmapService careerRoadmapService
    ) {
        this.careerRoadmapService = careerRoadmapService;
    }


    // Create roadmap
    @PostMapping
    public ResponseEntity<CareerRoadmap> createRoadmap(
            @RequestBody CareerRoadmap roadmap
    ) {

        return ResponseEntity.ok(
                careerRoadmapService.createRoadmap(roadmap)
        );
    }


    // Get all roadmaps of user
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<CareerRoadmap>> getUserRoadmaps(
            @PathVariable Long userId
    ) {

        return ResponseEntity.ok(
                careerRoadmapService.getUserRoadmaps(userId)
        );
    }


    // Get roadmap by id
    @GetMapping("/{id}")
    public ResponseEntity<CareerRoadmap> getRoadmapById(
            @PathVariable Long id
    ) {

        CareerRoadmap roadmap =
                careerRoadmapService.getRoadmapById(id);

        if (roadmap == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(roadmap);
    }


    // Delete roadmap
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteRoadmap(
            @PathVariable Long id
    ) {

        careerRoadmapService.deleteRoadmap(id);

        return ResponseEntity.ok(
                "Roadmap deleted successfully"
        );
    }
}