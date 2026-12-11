
package com.nova.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nova.backend.entity.AIChatHistory;
import com.nova.backend.entity.User;
import com.nova.backend.repository.UserRepository;
import com.nova.backend.service.AIChatService;

@RestController
@RequestMapping("/ai-chat")
@CrossOrigin(origins = {
        "http://localhost:5501",
        "http://127.0.0.1:5501"
})
public class AIChatController {

    private final AIChatService aiChatService;
    private final UserRepository userRepository;

    public AIChatController(
            AIChatService aiChatService,
            UserRepository userRepository) {
        this.aiChatService = aiChatService;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<?> chat(
            @RequestBody AIChatHistory chat,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please log in to use the AI Career Assistant.");
        }

        User user = userRepository
                .findByEmail(authentication.getName())
                .orElse(null);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authenticated user was not found.");
        }

        // Use the authenticated user's ID instead of trusting the request.
        chat.setUserId(user.getId());

        return ResponseEntity.ok(aiChatService.chat(chat));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserChats(
            @PathVariable Long userId,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please log in to access chat history.");
        }

        User user = userRepository
                .findByEmail(authentication.getName())
                .orElse(null);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authenticated user was not found.");
        }

        // Prevent users from accessing another user's chat history.
        if (!user.getId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You cannot access another user's chat history.");
        }

        List<AIChatHistory> chats =
                aiChatService.getUserChats(user.getId());

        return ResponseEntity.ok(chats);
    }
}

