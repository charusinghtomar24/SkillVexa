package com.nova.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nova.backend.dto.ProfileUpdateRequest;
import com.nova.backend.dto.UserResponse;
import com.nova.backend.entity.User;
import com.nova.backend.service.UserService;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Get all users
    @GetMapping
    public List<UserResponse> getUsers() {
        return userService.getAllUsers();
    }

    // Create a user
    @PostMapping
    public User createUser(@RequestBody User user) {
        return userService.saveUser(user);
    }

    // Get the logged-in user's profile
    @GetMapping("/profile")
    public UserResponse profile(Authentication authentication) {

        String email = authentication.getName();

        User user = userService.getUserByEmail(email);

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getCareerGoal()
        );
    }

    // Update the logged-in user's profile
    @PutMapping("/profile")
    public UserResponse updateProfile(
            Authentication authentication,
            @RequestBody ProfileUpdateRequest request
    ) {

        String currentEmail = authentication.getName();

        User user = userService.getUserByEmail(currentEmail);

        // Validate full name
        if (request.getName() == null
                || request.getName().isBlank()) {

            throw new IllegalArgumentException(
                    "Full name is required."
            );
        }

        // Update email if provided
        String requestedEmail = request.getEmail();

        if (requestedEmail != null && !requestedEmail.isBlank()) {

            requestedEmail = requestedEmail.trim().toLowerCase();

            // Prevent duplicate email addresses
            if (!requestedEmail.equalsIgnoreCase(user.getEmail())
                    && userService.emailExists(requestedEmail)) {

                throw new IllegalArgumentException(
                        "This email is already registered."
                );
            }

            user.setEmail(requestedEmail);
        }

        // Update name
        user.setName(request.getName().trim());

        // Update optional fields only when provided
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }

        if (request.getCareerGoal() != null) {
            user.setCareerGoal(request.getCareerGoal());
        }

        // Save changes
        User savedUser = userService.updateUser(user);

        // Return safe profile information
        return new UserResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getPhone(),
                savedUser.getCareerGoal()
        );
    }

    // Permanently delete the logged-in user's account
    @DeleteMapping("/account")
    public ResponseEntity<Void> deleteAccount(
            Authentication authentication
    ) {

        if (authentication == null
                || authentication.getName() == null
                || authentication.getName().isBlank()) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        String email = authentication.getName();

        // UserService must implement the complete account-deletion logic.
        userService.deleteAccount(email);

        // 204 No Content indicates successful deletion.
        return ResponseEntity.noContent().build();
    }
}