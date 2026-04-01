package com.example.demo.security;

public interface JwtProvider {
    String generateToken(String phone);
    String extractUsername(String token);
    boolean validateToken(String token);
}
