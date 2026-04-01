package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.service.AuthService;
import com.example.demo.service.OtpService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private OtpService otpService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse result = authService.login(request.getPhone(), request.getPassword());
        return ResponseEntity.ok(ApiResponse.success("Login successful", result));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse result = authService.register(
                request.getName(), request.getPhone(), request.getPassword());
        return ResponseEntity.ok(ApiResponse.success("Registration successful", result));
    }

    @PostMapping("/send-otp")
    public ResponseEntity<ApiResponse<String>> sendOtp(@RequestBody Map<String, String> body) {
        String msg = otpService.sendOtp(body.get("phone"));
        return ResponseEntity.ok(ApiResponse.success(msg, null));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<String>> verifyOtp(@RequestBody Map<String, String> body) {
        otpService.verifyOtp(body.get("phone"), body.get("code"));
        return ResponseEntity.ok(ApiResponse.success("OTP verified", null));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<String>> resetPassword(@RequestBody Map<String, String> body) {
        otpService.resetPassword(body.get("phone"), body.get("code"), body.get("newPassword"));
        return ResponseEntity.ok(ApiResponse.success("Password reset successful", null));
    }
}