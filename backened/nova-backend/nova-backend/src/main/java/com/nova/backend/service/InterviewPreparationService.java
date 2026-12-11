package com.nova.backend.service;

import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.nova.backend.entity.InterviewQuestion;
import com.nova.backend.repository.InterviewQuestionRepository;

@Service
@Transactional
public class InterviewPreparationService {

    private final InterviewQuestionRepository interviewQuestionRepository;

    public InterviewPreparationService(
            InterviewQuestionRepository interviewQuestionRepository) {
        this.interviewQuestionRepository = interviewQuestionRepository;
    }

    public InterviewQuestion addQuestion(InterviewQuestion question) {
        validateQuestion(question);

        question.setRole(normalizeRole(question.getRole()));
        question.setDifficulty(normalizeDifficulty(question.getDifficulty()));

        // For older clients, use category as role if role was not provided.
        if (!StringUtils.hasText(question.getRole())) {
            question.setRole(question.getCategory().trim());
        }

        return interviewQuestionRepository.save(question);
    }

    @Transactional(readOnly = true)
    public List<InterviewQuestion> getAllQuestions() {
        return interviewQuestionRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<InterviewQuestion> getQuestionsByCategory(String category) {
        return interviewQuestionRepository.findByCategory(category);
    }

    @Transactional(readOnly = true)
    public List<InterviewQuestion> getQuestionsByDifficulty(String difficulty) {
        return interviewQuestionRepository.findByDifficulty(
                normalizeDifficulty(difficulty)
        );
    }

    @Transactional(readOnly = true)
    public List<InterviewQuestion> getQuestionsByRole(String role) {
        requireText(role, "Role");

        return interviewQuestionRepository.findByRoleIgnoreCase(role.trim());
    }

    @Transactional(readOnly = true)
    public List<InterviewQuestion> getQuestionsByRoleAndDifficulty(
            String role,
            String difficulty) {

        requireText(role, "Role");
        requireText(difficulty, "Difficulty");

        return interviewQuestionRepository
                .findByRoleIgnoreCaseAndDifficultyIgnoreCaseOrderByIdAsc(
                        role.trim(),
                        normalizeDifficulty(difficulty)
                );
    }

    public InterviewQuestion updateQuestion(
            Long id,
            InterviewQuestion updatedQuestion) {

        validateQuestion(updatedQuestion);

        InterviewQuestion existingQuestion =
                interviewQuestionRepository.findById(id)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Question not found with ID: " + id
                                )
                        );

        existingQuestion.setQuestion(updatedQuestion.getQuestion().trim());
        existingQuestion.setCategory(updatedQuestion.getCategory().trim());
        existingQuestion.setDifficulty(
                normalizeDifficulty(updatedQuestion.getDifficulty())
        );
        existingQuestion.setAnswer(updatedQuestion.getAnswer());

        if (StringUtils.hasText(updatedQuestion.getRole())) {
            existingQuestion.setRole(normalizeRole(updatedQuestion.getRole()));
        } else {
            existingQuestion.setRole(existingQuestion.getCategory());
        }

        return interviewQuestionRepository.save(existingQuestion);
    }

    public void deleteQuestion(Long id) {
        if (!interviewQuestionRepository.existsById(id)) {
            throw new IllegalArgumentException(
                    "Question not found with ID: " + id
            );
        }

        interviewQuestionRepository.deleteById(id);
    }

    private void validateQuestion(InterviewQuestion question) {
        if (question == null) {
            throw new IllegalArgumentException("Question data is required");
        }

        requireText(question.getQuestion(), "Question");
        requireText(question.getCategory(), "Category");
        requireText(question.getDifficulty(), "Difficulty");

        if (StringUtils.hasText(question.getRole())) {
            requireText(question.getRole(), "Role");
        }

        String difficulty = normalizeDifficulty(question.getDifficulty());

        if (!List.of("Easy", "Medium", "Hard").contains(difficulty)) {
            throw new IllegalArgumentException(
                    "Difficulty must be Easy, Medium, or Hard"
            );
        }
    }

    private String normalizeDifficulty(String difficulty) {
        requireText(difficulty, "Difficulty");

        String normalized = difficulty.trim().toLowerCase(Locale.ROOT);

        return switch (normalized) {
            case "easy" -> "Easy";
            case "medium" -> "Medium";
            case "hard" -> "Hard";
            default -> difficulty.trim();
        };
    }

    private String normalizeRole(String role) {
        return StringUtils.hasText(role) ? role.trim() : null;
    }

    private void requireText(String value, String fieldName) {
        if (!StringUtils.hasText(value)) {
            throw new IllegalArgumentException(fieldName + " is required");
        }
    }
}