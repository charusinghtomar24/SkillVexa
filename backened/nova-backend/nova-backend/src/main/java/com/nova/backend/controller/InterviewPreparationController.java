package com.nova.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.ExceptionHandler;

import com.nova.backend.entity.InterviewQuestion;
import com.nova.backend.service.InterviewPreparationService;

@RestController
@RequestMapping("/interview")
public class InterviewPreparationController {

    private final InterviewPreparationService interviewPreparationService;

    public InterviewPreparationController(
            InterviewPreparationService interviewPreparationService) {
        this.interviewPreparationService = interviewPreparationService;
    }

    // Add a question
    @PostMapping("/add")
    public ResponseEntity<InterviewQuestion> addQuestion(
            @RequestBody InterviewQuestion question) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(interviewPreparationService.addQuestion(question));
    }

    // Get all questions
    @GetMapping("/all")
    public List<InterviewQuestion> getAllQuestions() {
        return interviewPreparationService.getAllQuestions();
    }

    // Get questions by role and optional difficulty
    // Example: /interview/questions?role=Java%20Developer&difficulty=Easy
    @GetMapping("/questions")
    public List<InterviewQuestion> getQuestions(
            @RequestParam String role,
            @RequestParam(required = false) String difficulty) {

        if (difficulty == null || difficulty.isBlank()) {
            return interviewPreparationService.getQuestionsByRole(role);
        }

        return interviewPreparationService.getQuestionsByRoleAndDifficulty(
                role,
                difficulty
        );
    }

    // Existing category API retained
    @GetMapping("/category/{category}")
    public List<InterviewQuestion> getByCategory(
            @PathVariable String category) {

        return interviewPreparationService.getQuestionsByCategory(category);
    }

    // Existing difficulty API retained
    @GetMapping("/difficulty/{difficulty}")
    public List<InterviewQuestion> getByDifficulty(
            @PathVariable String difficulty) {

        return interviewPreparationService.getQuestionsByDifficulty(difficulty);
    }

    // Update a question
    @PutMapping("/{id}")
    public InterviewQuestion updateQuestion(
            @PathVariable Long id,
            @RequestBody InterviewQuestion question) {

        return interviewPreparationService.updateQuestion(id, question);
    }

    // Delete a question
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteQuestion(@PathVariable Long id) {

        interviewPreparationService.deleteQuestion(id);

        return ResponseEntity.ok("Question deleted successfully");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleBadRequest(
            IllegalArgumentException exception) {

        String message = exception.getMessage();

        if (message != null && message.startsWith("Question not found")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(message);
        }

        return ResponseEntity.badRequest().body(message);
    }
}