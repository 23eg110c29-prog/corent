package com.example.demo.service;

import com.example.demo.entity.OtpCode;
import com.example.demo.entity.User;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.OtpCodeRepository;
import com.example.demo.repository.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;

@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);

    @Autowired
    private OtpCodeRepository otpRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private Way2SmsService way2SmsService;

    public String sendOtp(String phone) {
        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with phone: " + phone));

        String code = String.format("%06d", new Random().nextInt(999999));

        OtpCode otp = new OtpCode();
        otp.setPhone(phone);
        otp.setCode(code);
        otp.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        otp.setUsed(false);
        otpRepository.save(otp);

        if (way2SmsService.isSmsDeliveryEnabled()) {
            if (!way2SmsService.isConfiguredForSending()) {
                throw new BadRequestException("SMS is enabled but Way2SMS API key, secret, or sender ID is missing in configuration.");
            }
            way2SmsService.sendOtpSms(phone, code);
            return "OTP sent to your mobile via SMS";
        }

        log.info("========================================");
        log.info("OTP for {}: {} (enable app.sms.way2sms to send via Way2SMS)", phone, code);
        log.info("========================================");

        return "OTP generated (Way2SMS disabled — check server logs for the code)";
    }

    public boolean verifyOtp(String phone, String code) {
        OtpCode otp = otpRepository.findTopByPhoneAndUsedFalseOrderByCreatedAtDesc(phone)
                .orElseThrow(() -> new BadRequestException("No OTP found. Please request a new one."));

        if (otp.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP expired. Please request a new one.");
        }

        if (!otp.getCode().equals(code)) {
            throw new BadRequestException("Invalid OTP");
        }

        otp.setUsed(true);
        otpRepository.save(otp);
        return true;
    }

    public void resetPassword(String phone, String code, String newPassword) {
        verifyOtp(phone, code);

        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        log.info("Password reset for phone: {}", phone);
    }
}
