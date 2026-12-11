package com.nova.backend.service;

public class SkillLearningGuide {

    public static String getGuide(String skill) {

        if (skill.equalsIgnoreCase("Java")) {
            return "Learn Core Java, OOPs, Collections, and Java backend development.";
        }

        else if (skill.equalsIgnoreCase("SQL")) {
            return "Learn database concepts, queries, joins, and optimization.";
        }

        else if (skill.equalsIgnoreCase("Spring Boot")) {
            return "Learn REST APIs, dependency injection, JPA, and backend development.";
        }

        else if (skill.equalsIgnoreCase("REST API")) {
            return "Learn API design, HTTP methods, request-response handling.";
        }

        else if (skill.equalsIgnoreCase("React")) {
            return "Learn components, hooks, state management, and frontend development.";
        }

        else if (skill.equalsIgnoreCase("Docker")) {
            return "Learn containers, images, Docker Compose, and deployment basics.";
        }

        else if (skill.equalsIgnoreCase("Python")) {
            return "Learn Python basics, libraries, and programming concepts.";
        }

        else if (skill.equalsIgnoreCase("Machine Learning")) {
            return "Learn ML algorithms, model training, and evaluation.";
        }

        return "Start learning basics of " + skill + ".";
    }
}