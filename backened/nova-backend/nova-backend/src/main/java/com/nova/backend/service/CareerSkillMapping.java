package com.nova.backend.service;

import java.util.Arrays;
import java.util.List;

public class CareerSkillMapping {


    public static List<String> getRequiredSkills(String careerGoal) {


        if (careerGoal == null) {
            return List.of();
        }


        if (careerGoal.equalsIgnoreCase("Java Full Stack Developer")) {

            return Arrays.asList(
                    "Java",
                    "SQL",
                    "Spring Boot",
                    "REST API",
                    "React",
                    "Docker"
            );

        } else if (careerGoal.equalsIgnoreCase("Data Analyst")) {

            return Arrays.asList(
                    "Python",
                    "SQL",
                    "Excel",
                    "Tableau",
                    "Statistics"
            );

        } else if (careerGoal.equalsIgnoreCase("Data Scientist")) {

            return Arrays.asList(
                    "Python",
                    "Machine Learning",
                    "Statistics",
                    "Pandas",
                    "NumPy"
            );

        } else if (careerGoal.equalsIgnoreCase("AI Engineer")) {

            return Arrays.asList(
                    "Python",
                    "Machine Learning",
                    "Deep Learning",
                    "TensorFlow",
                    "Data Science"
            );

        } else if (careerGoal.equalsIgnoreCase("Backend Developer")) {

            return Arrays.asList(
                    "Java",
                    "Spring Boot",
                    "SQL",
                    "REST API",
                    "Microservices"
            );

        } else if (careerGoal.equalsIgnoreCase("Frontend Developer")) {

            return Arrays.asList(
                    "HTML",
                    "CSS",
                    "JavaScript",
                    "React",
                    "Responsive Design"
            );

        } else if (careerGoal.equalsIgnoreCase("Full Stack Developer")) {

            return Arrays.asList(
                    "HTML",
                    "CSS",
                    "JavaScript",
                    "React",
                    "Java",
                    "Spring Boot",
                    "SQL"
            );

        } else if (careerGoal.equalsIgnoreCase("Cloud Engineer")) {

            return Arrays.asList(
                    "Linux",
                    "AWS",
                    "Networking",
                    "Docker",
                    "Cloud Computing"
            );

        } else if (careerGoal.equalsIgnoreCase("DevOps Engineer")) {

            return Arrays.asList(
                    "Linux",
                    "Docker",
                    "Kubernetes",
                    "CI/CD",
                    "AWS"
            );

        } else if (careerGoal.equalsIgnoreCase("Cybersecurity Analyst")) {

            return Arrays.asList(
                    "Networking",
                    "Linux",
                    "Ethical Hacking",
                    "Security Tools"
            );

        } else if (careerGoal.equalsIgnoreCase("QA Engineer")) {

            return Arrays.asList(
                    "Manual Testing",
                    "Automation Testing",
                    "Selenium",
                    "SQL"
            );

        } else if (careerGoal.equalsIgnoreCase("Mobile App Developer")) {

            return Arrays.asList(
                    "Java",
                    "Kotlin",
                    "Android Studio",
                    "Firebase"
            );

        } else if (careerGoal.equalsIgnoreCase("UI/UX Designer")) {

            return Arrays.asList(
                    "Figma",
                    "Wireframing",
                    "Prototyping",
                    "Design Principles"
            );
        }


        return List.of();
    }
}