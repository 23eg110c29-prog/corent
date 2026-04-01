package com.example.demo.service;

import com.example.demo.dto.AuthResponse;
import com.example.demo.entity.User;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtProvider;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock(strictness = Mock.Strictness.LENIENT)
    private UserRepository userRepository;

    @Mock(strictness = Mock.Strictness.LENIENT)
    private JwtProvider jwtUtil;

    @Mock(strictness = Mock.Strictness.LENIENT)
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    @Test
    @DisplayName("Login with valid credentials returns token")
    void testLoginSuccess() {
        User user = new User();
        user.setId(1L);
        user.setName("Test");
        user.setPhone("1234567890");
        user.setPassword("$2a$10$hashedpassword");

        when(userRepository.findByPhone("1234567890")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password", "$2a$10$hashedpassword")).thenReturn(true);
        when(jwtUtil.generateToken("1234567890")).thenReturn("mock-jwt-token");

        AuthResponse response = authService.login("1234567890", "password");

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        assertEquals("Test", response.getUser().getName());
    }

    @Test
    @DisplayName("Login with wrong password throws BadRequestException")
    void testLoginWrongPassword() {
        User user = new User();
        user.setPhone("1234567890");
        user.setPassword("$2a$10$hashedpassword");

        when(userRepository.findByPhone("1234567890")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "$2a$10$hashedpassword")).thenReturn(false);

        assertThrows(BadRequestException.class, () ->
                authService.login("1234567890", "wrong")
        );
    }

    @Test
    @DisplayName("Login with non-existent phone throws ResourceNotFoundException")
    void testLoginUserNotFound() {
        when(userRepository.findByPhone("0000000000")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                authService.login("0000000000", "password")
        );
    }

    @Test
    @DisplayName("Register with new phone succeeds")
    void testRegisterSuccess() {
        when(userRepository.findByPhone("9876543210")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("password")).thenReturn("$2a$10$encoded");
        when(jwtUtil.generateToken("9876543210")).thenReturn("new-token");

        User savedUser = new User();
        savedUser.setId(1L);
        savedUser.setName("New User");
        savedUser.setPhone("9876543210");
        savedUser.setPassword("$2a$10$encoded");

        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        AuthResponse response = authService.register("New User", "9876543210", "password");

        assertNotNull(response);
        assertEquals("new-token", response.getToken());
        assertNotNull(response.getUser());
        verify(passwordEncoder).encode("password");
    }

    @Test
    @DisplayName("Register with existing phone throws BadRequestException")
    void testRegisterDuplicatePhone() {
        User existing = new User();
        existing.setPhone("1234567890");

        when(userRepository.findByPhone("1234567890")).thenReturn(Optional.of(existing));

        assertThrows(BadRequestException.class, () ->
                authService.register("Name", "1234567890", "password")
        );
    }
}
