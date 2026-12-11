package com.nova.backend.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class ResumeAnalyzerService {

    public ResumeAnalyzerResult analyze(
            String resumeText,
            String targetRole,
            String jobDescription
    ) {

        if (resumeText == null || resumeText.isBlank()) {
            throw new IllegalArgumentException(
                    "Resume text cannot be empty"
            );
        }

        if (targetRole == null || targetRole.isBlank()) {
            throw new IllegalArgumentException(
                    "Target job role is required"
            );
        }

        List<String> requiredSkills;

        /*
         * If Job Description is provided,
         * extract relevant skills from the JD.
         */
        if (jobDescription != null
                && !jobDescription.isBlank()) {

            requiredSkills =
                    extractSkillsFromJobDescription(
                            jobDescription
                    );

        } else {

            /*
             * If no JD is provided,
             * use standard skills for the selected role.
             */
            requiredSkills =
                    getSkillsForRole(targetRole);
        }

        String resumeLower =
                resumeText.toLowerCase();

        List<String> matchedSkills =
                new ArrayList<>();

        List<String> missingSkills =
                new ArrayList<>();

        for (String skill : requiredSkills) {

            if (resumeLower.contains(
                    skill.toLowerCase()
            )) {

                matchedSkills.add(skill);

            } else {

                missingSkills.add(skill);
            }
        }

        int score = 0;

        if (!requiredSkills.isEmpty()) {

            score =
                    (matchedSkills.size() * 100)
                    / requiredSkills.size();
        }

        String strengths;

        if (matchedSkills.isEmpty()) {

            strengths =
                    "The resume needs stronger alignment "
                    + "with the selected job role.";

        } else {

            strengths =
                    "The resume shows relevant knowledge "
                    + "in: "
                    + String.join(", ", matchedSkills);
        }

        String suggestions;

        if (missingSkills.isEmpty()) {

            suggestions =
                    "Your resume covers the main required "
                    + "skills for this role. Keep improving "
                    + "your projects and practical experience.";

        } else {

            suggestions =
                    "Consider improving these skills: "
                    + String.join(", ", missingSkills)
                    + ". Also add relevant projects or "
                    + "certifications where possible.";
        }

        return new ResumeAnalyzerResult(
                matchedSkills,
                missingSkills,
                score,
                strengths,
                suggestions
        );
    }


    private List<String> getSkillsForRole(
            String targetRole
    ) {

        String role =
                targetRole.toLowerCase();

        if (role.contains("java")
                || role.contains("java developer")) {

            return Arrays.asList(
                    "Java",
                    "OOP",
                    "DSA",
                    "Spring Boot",
                    "SQL",
                    "Git",
                    "REST API",
                    "HTML",
                    "CSS",
                    "JavaScript"
            );
        }

        if (role.contains("frontend")
                || role.contains("front end")
                || role.contains("web developer")) {

            return Arrays.asList(
                    "HTML",
                    "CSS",
                    "JavaScript",
                    "React",
                    "Git",
                    "REST API"
            );
        }

        if (role.contains("backend")
                || role.contains("back end")) {

            return Arrays.asList(
                    "Java",
                    "Spring Boot",
                    "SQL",
                    "REST API",
                    "Git",
                    "Database"
            );
        }

        if (role.contains("full stack")
                || role.contains("full-stack")) {

            return Arrays.asList(
                    "Java",
                    "Spring Boot",
                    "SQL",
                    "HTML",
                    "CSS",
                    "JavaScript",
                    "REST API",
                    "Git"
            );
        }

        if (role.contains("data analyst")
                || role.contains("data analyst")) {

            return Arrays.asList(
                    "SQL",
                    "Excel",
                    "Python",
                    "Data Analysis",
                    "Statistics",
                    "Power BI"
            );
        }

        if (role.contains("software engineer")
                || role.contains("software developer")) {

            return Arrays.asList(
                    "Java",
                    "OOP",
                    "DSA",
                    "SQL",
                    "Git",
                    "REST API",
                    "Problem Solving"
            );
        }

        /*
         * General skills for an unknown role.
         */
        return Arrays.asList(
                "Communication",
                "Problem Solving",
                "SQL",
                "Git",
                "Java"
        );
    }


    private List<String> extractSkillsFromJobDescription(
            String jobDescription
    ) {

        List<String> possibleSkills =
                Arrays.asList(
                        "Java",
                        "Python",
                        "C++",
                        "C",
                        "OOP",
                        "DSA",
                        "Spring Boot",
                        "Spring",
                        "SQL",
                        "MySQL",
                        "Database",
                        "HTML",
                        "CSS",
                        "JavaScript",
                        "React",
                        "Angular",
                        "Node.js",
                        "Git",
                        "GitHub",
                        "REST API",
                        "Excel",
                        "Power BI",
                        "Data Analysis",
                        "Statistics",
                        "Communication",
                        "Problem Solving",
                        "Teamwork",
                        "Leadership"
                );

        String jdLower =
                jobDescription.toLowerCase();

        List<String> extractedSkills =
                new ArrayList<>();

        for (String skill : possibleSkills) {

            if (jdLower.contains(
                    skill.toLowerCase()
            )) {

                extractedSkills.add(skill);
            }
        }

        /*
         * If the JD doesn't contain any
         * recognized skill, fall back to
         * general role-based requirements.
         */
        if (extractedSkills.isEmpty()) {

            extractedSkills =
                    Arrays.asList(
                            "Communication",
                            "Problem Solving",
                            "Teamwork"
                    );
        }

        return extractedSkills;
    }


    public static class ResumeAnalyzerResult {

        private final List<String> matchedSkills;
        private final List<String> missingSkills;
        private final int matchScore;
        private final String strengths;
        private final String suggestions;


        public ResumeAnalyzerResult(
                List<String> matchedSkills,
                List<String> missingSkills,
                int matchScore,
                String strengths,
                String suggestions
        ) {

            this.matchedSkills =
                    matchedSkills;

            this.missingSkills =
                    missingSkills;

            this.matchScore =
                    matchScore;

            this.strengths =
                    strengths;

            this.suggestions =
                    suggestions;
        }


        public List<String> getMatchedSkills() {
            return matchedSkills;
        }


        public List<String> getMissingSkills() {
            return missingSkills;
        }


        public int getMatchScore() {
            return matchScore;
        }


        public String getStrengths() {
            return strengths;
        }


        public String getSuggestions() {
            return suggestions;
        }
    }
}