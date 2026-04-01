package com.example.demo.service;

import com.example.demo.dto.AuthResponse;
import com.example.demo.entity.User;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtProvider;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtProvider jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public AuthResponse login(String phone, String password) {

        log.info("Login attempt for phone: {}", phone);

        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with phone: " + phone));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new BadRequestException("Invalid password");
        }

        String token = jwtUtil.generateToken(phone);
        log.info("Token generated successfully for phone: {}", phone);

        return new AuthResponse(token, user);
    }

    public AuthResponse register(String name, String phone, String password) {

        log.info("Registration attempt for phone: {}", phone);

        // Check for duplicate phone
        if (userRepository.findByPhone(phone).isPresent()) {
            throw new BadRequestException("Phone number already registered: " + phone);
        }

        User user = new User();
        user.setName(name);
        user.setPhone(phone);
        user.setPassword(passwordEncoder.encode(password));

        user = userRepository.save(user);
        log.info("User registered successfully: {} (ID: {})", name, user.getId());

        String token = jwtUtil.generateToken(phone);

        return new AuthResponse(token, user);
    }
}