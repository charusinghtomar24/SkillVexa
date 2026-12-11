package com.nova.backend.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.nova.backend.entity.User;
import com.nova.backend.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ================================
    // REGISTER NEW USER
    // ================================

    public User register(
            String name,
            String email,
            String password,
            String careerGoal
    ) {

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "Full name is required."
            );
        }

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "Email address is required."
            );
        }

        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException(
                    "Password is required."
            );
        }

        name = name.trim();
        email = email.trim().toLowerCase();

        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException(
                    "This email is already registered. Please log in."
            );
        }

        User user = new User(
                name,
                email,
                passwordEncoder.encode(password)
        );

        if (careerGoal != null && !careerGoal.isBlank()) {
            user.setCareerGoal(careerGoal.trim());
        }

        return userRepository.save(user);
    }

    // ================================
    // LOGIN USER
    // ================================

    public User login(String email, String password) {

        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {
            throw new IllegalArgumentException(
                    "Email and password are required."
            );
        }

        User user = userRepository.findByEmail(
                email.trim().toLowerCase()
        ).orElseThrow(() ->
                new RuntimeException(
                        "No account found with this email. Please create an account first."
                )
        );

        if (!passwordEncoder.matches(
                password,
                user.getPassword()
        )) {
            throw new RuntimeException(
                    "Incorrect password. Please try again."
            );
        }

        return user;
    }

    // ================================
    // CHANGE PASSWORD
    // ================================

    public void changePassword(
            String email,
            String currentPassword,
            String newPassword
    ) {

        if (currentPassword == null || currentPassword.isBlank()) {
            throw new IllegalArgumentException(
                    "Current password is required."
            );
        }

        if (newPassword == null || newPassword.isBlank()) {
            throw new IllegalArgumentException(
                    "New password is required."
            );
        }

        if (currentPassword.equals(newPassword)) {
            throw new IllegalArgumentException(
                    "New password must be different from current password."
            );
        }

        User user = userRepository.findByEmail(
                email.trim().toLowerCase()
        ).orElseThrow(() ->
                new RuntimeException("User not found.")
        );

        if (!passwordEncoder.matches(
                currentPassword,
                user.getPassword()
        )) {
            throw new RuntimeException(
                    "Current password is incorrect."
            );
        }

        user.setPassword(
                passwordEncoder.encode(newPassword)
        );

        userRepository.save(user);
    }
}