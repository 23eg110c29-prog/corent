package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.entity.Notification;
import com.example.demo.entity.User;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepo;

    @Autowired
    private UserRepository userRepo;

    private User getUser(Authentication auth) {
        return userRepo.findByPhone(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Notification>>> getMyNotifications(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Notifications", 
                notificationRepo.findByUserIdOrderByTimestampDesc(user.getId())));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Unread count", 
                notificationRepo.countByUserIdAndIsReadFalse(user.getId())));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Notification>> markAsRead(
            Authentication auth, @PathVariable Long id) {
        getUser(auth); // Verification
        Notification n = notificationRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        n.setRead(true);
        return ResponseEntity.ok(ApiResponse.success("Marked as read", notificationRepo.save(n)));
    }

    @PutMapping("/read-all")
    public ResponseEntity<ApiResponse<String>> markAllAsRead(Authentication auth) {
        User user = getUser(auth);
        List<Notification> unread = notificationRepo.findByUserIdOrderByTimestampDesc(user.getId());
        for (Notification n : unread) {
            if (!n.isRead()) {
                n.setRead(true);
                notificationRepo.save(n);
            }
        }
        return ResponseEntity.ok(ApiResponse.success("All marked as read", null));
    }
}
