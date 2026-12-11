
package com.nova.backend.controller;

import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nova.backend.dto.ChangePasswordRequest;
import com.nova.backend.dto.LoginResponse;
import com.nova.backend.entity.User;
import com.nova.backend.security.JwtService;
import com.nova.backend.service.AuthService;
import com.nova.backend.service.PasswordResetService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final PasswordResetService passwordResetService;

    public AuthController(
            AuthService authService,
            JwtService jwtService,
            PasswordResetService passwordResetService
    ) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.passwordResetService = passwordResetService;
    }

    // =====================================
    // REGISTER NEW USER
    // =====================================

    @PostMapping("/register")
    public LoginResponse register(
            @RequestBody RegisterRequest request
    ) {

        if (request.getConfirmPassword() == null
                || !request.getConfirmPassword()
                .equals(request.getPassword())) {

            throw new IllegalArgumentException(
                    "Password and confirm password do not match."
            );
        }

        User user = authService.register(
                request.getName(),
                request.getEmail(),
                request.getPassword(),
                request.getCareerGoal()
        );

        String token = jwtService.generateToken(
                user.getEmail()
        );

        return new LoginResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                token,
                user.getRole()
        );
    }

    // =====================================
    // LOGIN
    // =====================================

    @PostMapping("/login")
    public LoginResponse login(
            @RequestBody LoginRequest request
    ) {

        User user = authService.login(
                request.getEmail(),
                request.getPassword()
        );

        String token = jwtService.generateToken(
                user.getEmail()
        );

        return new LoginResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                token,
                user.getRole()
        );
    }

    // =====================================
    // CHANGE PASSWORD
    // =====================================

    @PostMapping("/change-password")
    public String changePassword(
            @RequestBody ChangePasswordRequest request,
            Authentication authentication
    ) {

        if (authentication == null) {
            throw new IllegalStateException(
                    "You must be logged in to change your password."
            );
        }

        String email = authentication.getName();

        authService.changePassword(
                email,
                request.getCurrentPassword(),
                request.getNewPassword()
        );

        return "Password changed successfully";
    }

    // =====================================
    // FORGOT PASSWORD - SEND EMAIL OTP
    // =====================================

    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(
            @RequestBody ForgotPasswordRequest request
    ) {

        passwordResetService.sendOtp(
                request.getEmail()
        );

        return Map.of(
                "message",
                "OTP sent successfully if the account exists. Please check your email."
        );
    }

    // =====================================
    // RESET PASSWORD - VERIFY OTP
    // =====================================

    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(
            @RequestBody ResetPasswordRequest request
    ) {

        if (request.getNewPassword() == null
                || request.getConfirmPassword() == null
                || !request.getNewPassword()
                .equals(request.getConfirmPassword())) {

            throw new IllegalArgumentException(
                    "New password and confirm password do not match."
            );
        }

        passwordResetService.resetPassword(
                request.getEmail(),
                request.getOtp(),
                request.getNewPassword()
        );

        return Map.of(
                "message",
                "Password reset successfully. Please log in with your new password."
        );
    }

    // =====================================
    // REGISTER REQUEST
    // =====================================

    public static class RegisterRequest {

        private String name;
        private String email;
        private String password;
        private String confirmPassword;
        private String careerGoal;

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getConfirmPassword() {
            return confirmPassword;
        }

        public void setConfirmPassword(String confirmPassword) {
            this.confirmPassword = confirmPassword;
        }

        public String getCareerGoal() {
            return careerGoal;
        }

        public void setCareerGoal(String careerGoal) {
            this.careerGoal = careerGoal;
        }
    }

    // =====================================
    // LOGIN REQUEST
    // =====================================

    public static class LoginRequest {

        private String email;
        private String password;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }

    // =====================================
    // FORGOT PASSWORD REQUEST
    // =====================================

    public static class ForgotPasswordRequest {

        private String email;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }
    }

    // =====================================
    // RESET PASSWORD REQUEST
    // =====================================

    public static class ResetPasswordRequest {

        private String email;
        private String otp;
        private String newPassword;
        private String confirmPassword;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getOtp() {
            return otp;
        }

        public void setOtp(String otp) {
            this.otp = otp;
        }

        public String getNewPassword() {
            return newPassword;
        }

        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }

        public String getConfirmPassword() {
            return confirmPassword;
        }

        public void setConfirmPassword(String confirmPassword) {
            this.confirmPassword = confirmPassword;
        }
    }
}

