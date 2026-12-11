
package com.nova.backend.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Locale;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nova.backend.entity.PasswordResetOtp;
import com.nova.backend.entity.User;
import com.nova.backend.repository.PasswordResetOtpRepository;
import com.nova.backend.repository.UserRepository;

@Service
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetOtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetOtpRepository otpRepository,
            PasswordEncoder passwordEncoder,
            JavaMailSender mailSender
    ) {
        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
    }

    @Transactional
    public void sendOtp(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "Email address is required."
            );
        }

        String normalizedEmail =
                email.trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "If an account exists with this email, an OTP can be sent."
                ));

        otpRepository.deleteByEmail(normalizedEmail);

        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1_000_000)
        );

        PasswordResetOtp resetOtp = new PasswordResetOtp(
                normalizedEmail,
                passwordEncoder.encode(otp),
                LocalDateTime.now().plusMinutes(5)
        );

        otpRepository.save(resetOtp);

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setTo(user.getEmail());
            message.setSubject("Skillvexa Password Reset OTP");
            message.setText(
                    "Hello " + user.getName() + ",\n\n"
                    + "Your Skillvexa password reset OTP is: "
                    + otp + "\n\n"
                    + "This OTP expires in 5 minutes and can only be used once.\n"
                    + "If you did not request this reset, please ignore this email.\n\n"
                    + "Regards,\nSkillvexa Team"
            );

            mailSender.send(message);

        } catch (Exception e) {
            otpRepository.deleteByEmail(normalizedEmail);

            throw new RuntimeException(
                    "Unable to send OTP email. Check the email configuration and try again."
            );
        }
    }

    @Transactional
    public void resetPassword(
            String email,
            String otp,
            String newPassword
    ) {

        if (email == null || email.isBlank()
                || otp == null || otp.isBlank()
                || newPassword == null || newPassword.isBlank()) {
            throw new IllegalArgumentException(
                    "Email, OTP, and new password are required."
            );
        }

        if (!otp.matches("\\d{6}")) {
            throw new IllegalArgumentException(
                    "Please enter a valid six-digit OTP."
            );
        }

        if (newPassword.length() < 8) {
            throw new IllegalArgumentException(
                    "Password must be at least 8 characters long."
            );
        }

        String normalizedEmail =
                email.trim().toLowerCase(Locale.ROOT);

        PasswordResetOtp resetOtp = otpRepository
                .findTopByEmailAndUsedFalseOrderByIdDesc(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "OTP is invalid or expired. Please request a new OTP."
                ));

        if (!resetOtp.getExpiresAt().isAfter(LocalDateTime.now())) {
            resetOtp.setUsed(true);
            otpRepository.save(resetOtp);

            throw new IllegalArgumentException(
                    "OTP has expired. Please request a new OTP."
            );
        }

        if (!passwordEncoder.matches(otp, resetOtp.getOtpHash())) {
            throw new IllegalArgumentException(
                    "Incorrect OTP. Please try again."
            );
        }

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Unable to reset password for this account."
                ));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        resetOtp.setUsed(true);
        otpRepository.save(resetOtp);
    }
}

