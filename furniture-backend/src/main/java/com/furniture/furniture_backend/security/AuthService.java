
package com.furniture.furniture_backend.security;

import com.furniture.furniture_backend.dto.AuthResponse;
import com.furniture.furniture_backend.dto.LoginRequest;
import com.furniture.furniture_backend.dto.RegisterRequest;
import com.furniture.furniture_backend.dto.UserDTO;
import com.furniture.furniture_backend.entity.Role;
import com.furniture.furniture_backend.entity.User;
import com.furniture.furniture_backend.exception.EmailAlreadyExistsException;
import com.furniture.furniture_backend.exception.InvalidCredentialsException;
import com.furniture.furniture_backend.mapper.UserMapper;
import com.furniture.furniture_backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.furniture.furniture_backend.service.EmailService;
import com.furniture.furniture_backend.entity.PasswordResetToken;
import com.furniture.furniture_backend.repository.PasswordResetTokenRepository;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService, EmailService emailService, PasswordResetTokenRepository passwordResetTokenRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
    }

    public UserDTO register(RegisterRequest request) {

        if (userRepository.existsByEmailIgnoreCase(
                request.getEmail().trim())) {
            throw new EmailAlreadyExistsException(
                    "Email is already registered");
        }

        User user = new User();

        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());

        // Customers cannot assign themselves the ADMIN role.
        user.setRole(Role.CUSTOMER);

        User savedUser = userRepository.save(user);
        try {
            emailService.sendWelcomeEmail(
                    savedUser.getEmail(),
                    savedUser.getFirstName()
            );
        } catch (Exception e) {
            System.err.println(
                    "Welcome email failed: " + e.getMessage()
            );
        }

        return UserMapper.toDTO(savedUser);
    }

    public AuthResponse login(LoginRequest request) {

        User user = userRepository
                .findByEmailIgnoreCase(request.getEmail().trim())
                .orElseThrow(() ->
                        new InvalidCredentialsException(
                                "Invalid email or password"));

        if (!user.isActive() ||
                !passwordEncoder.matches(
                        request.getPassword(), user.getPassword())) {

            throw new InvalidCredentialsException(
                    "Invalid email or password");
        }

        String token = jwtService.generateToken(user);

        try {
            emailService.sendLoginEmail(
                    user.getEmail(),
                    user.getFirstName()
            );
        } catch (Exception e) {
            System.err.println(
                    "Login email failed: " + e.getMessage()
            );
        }

        return new AuthResponse(
                "Login successful",
                token,
                UserMapper.toDTO(user)
        );
    }

    public void forgotPassword(String email) {

        userRepository.findByEmailIgnoreCase(email.trim())
                .ifPresent(user -> {

                    byte[] randomBytes = new byte[32];
                    secureRandom.nextBytes(randomBytes);

                    String resetToken = Base64.getUrlEncoder()
                            .withoutPadding()
                            .encodeToString(randomBytes);

                    String tokenHash = hashToken(resetToken);

                    passwordResetTokenRepository.deleteByUserId(
                            user.getId()
                    );

                    PasswordResetToken passwordResetToken =
                            new PasswordResetToken();

                    passwordResetToken.setUser(user);
                    passwordResetToken.setTokenHash(tokenHash);
                    passwordResetToken.setExpiryDate(
                            LocalDateTime.now().plusMinutes(15)
                    );

                    passwordResetTokenRepository.save(
                            passwordResetToken
                    );

                    try {
                        emailService.sendPasswordResetEmail(
                                user.getEmail(),
                                user.getFirstName(),
                                resetToken
                        );
                    } catch (Exception e) {
                        System.err.println(
                                "Password reset email failed: " + e.getMessage()
                        );
                    }
                });
    }

    private String hashToken(String token) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder().encodeToString(hash);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Unable to hash password reset token", e
            );
        }
    }

    public void resetPassword(String token, String newPassword) {

        String tokenHash = hashToken(token);

        PasswordResetToken resetToken =
                passwordResetTokenRepository.findByTokenHash(tokenHash)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Invalid or expired reset token"
                                )
                        );

        if (resetToken.isUsed() ||
                resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "Invalid or expired reset token"
            );
        }

        User user = resetToken.getUser();

        user.setPassword(passwordEncoder.encode(newPassword));

        userRepository.save(user);

        resetToken.setUsed(true);

        passwordResetTokenRepository.save(resetToken);
    }
}
