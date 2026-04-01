package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.entity.Payment;
import com.example.demo.entity.User;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.PaymentRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    @Autowired
    private PaymentRepository paymentRepo;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private NotificationService notify;

    private User getUser(Authentication auth) {
        return userRepo.findByPhone(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @PostMapping("/checkout")
    public ResponseEntity<ApiResponse<Payment>> createPayment(
            Authentication auth,
            @RequestBody Payment request) {
        
        User user = getUser(auth);
        request.setUser(user);
        request.setStatus("PENDING");
        request.setTimestamp(LocalDateTime.now());
        request.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        
        return ResponseEntity.ok(ApiResponse.success("Payment initiated", paymentRepo.save(request)));
    }

    @PutMapping("/{id}/confirm")
    public ResponseEntity<ApiResponse<Payment>> confirmPayment(
            Authentication auth,
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam String provider) {
        
        getUser(auth); // Verification
        Payment p = paymentRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        
        p.setStatus(status); // SUCCESS or FAILED
        p.setProvider(provider);
        p = paymentRepo.save(p);
        
        if ("SUCCESS".equals(status)) {
            notify.send(p.getUser(), "💰 Payment Successful!", 
                "Your " + p.getType() + " of ₹" + p.getAmount() + " was processed via " + provider, 
                "SUCCESS", "/payments");
        }
        
        return ResponseEntity.ok(ApiResponse.success("Payment " + status.toLowerCase(), p));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<Payment>>> getMyPayments(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Transaction history", 
                paymentRepo.findByUserIdOrderByTimestampDesc(user.getId())));
    }
}
