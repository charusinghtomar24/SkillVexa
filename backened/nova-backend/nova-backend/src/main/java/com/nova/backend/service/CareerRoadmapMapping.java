package com.nova.backend.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class CareerRoadmapMapping {

    public static List<String> getRoadmap(String careerGoal) {

        if (careerGoal == null || careerGoal.trim().isEmpty()) {
            throw new IllegalArgumentException(
                "Please enter a career goal."
            );
        }

        String goal = careerGoal.trim();
        String normalizedGoal = goal.toLowerCase(Locale.ROOT);

        List<String> roadmap = new ArrayList<>();

        roadmap.add(
            "Month 1: Research the " + goal
            + " career, understand its responsibilities, "
            + "and learn the required fundamentals."
        );

        roadmap.add(
            "Month 2: Learn the essential skills, tools, "
            + "technologies, and concepts required for "
            + "a career as a " + goal + "."
        );

        roadmap.add(
            "Month 3: Practice your skills through exercises, "
            + "case studies, and practical assignments "
            + "related to " + goal + "."
        );

        roadmap.add(
            "Month 4: Build practical projects or complete "
            + "realistic work samples relevant to "
            + goal + "."
        );

        roadmap.add(
            "Month 5: Prepare your resume, portfolio, "
            + "interview skills, and job applications "
            + "for " + goal + " opportunities."
        );

        if (normalizedGoal.contains("java")
                || normalizedGoal.contains("software developer")
                || normalizedGoal.contains("web developer")
                || normalizedGoal.contains("software engineer")) {

            roadmap.set(1,
                "Month 2: Learn programming, problem-solving, "
                + "data structures, algorithms, and version control."
            );

            roadmap.set(2,
                "Month 3: Practice coding and develop "
                + "applications using relevant programming "
                + "languages and frameworks."
            );
        }

        if (normalizedGoal.contains("data analyst")
                || normalizedGoal.contains("data scientist")) {

            roadmap.set(1,
                "Month 2: Learn Excel, SQL, statistics, "
                + "and data-cleaning techniques."
            );

            roadmap.set(2,
                "Month 3: Practice data analysis using "
                + "appropriate tools and programming libraries."
            );
        }

        if (normalizedGoal.contains("designer")
                || normalizedGoal.contains("graphic design")
                || normalizedGoal.contains("ui/ux")) {

            roadmap.set(1,
                "Month 2: Learn design fundamentals, "
                + "typography, color theory, and relevant tools."
            );

            roadmap.set(2,
                "Month 3: Practice design tasks and create "
                + "sample work for your portfolio."
            );
        }

        return roadmap;
    }
}