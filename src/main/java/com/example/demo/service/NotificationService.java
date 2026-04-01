package com.example.demo.service;

import com.example.demo.entity.Notification;
import com.example.demo.entity.User;
import com.example.demo.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepo;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public Notification send(User user, String title, String message, String type, String link) {
        Notification n = new Notification();
        n.setUser(user);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type);
        n.setLink(link);
        n.setTimestamp(LocalDateTime.now());
        n.setRead(false);
        
        n = notificationRepo.save(n);
        
        // Push real-time to user
        messagingTemplate.convertAndSendToUser(
                user.getPhone(), "/queue/notifications", n);
        
        return n;
    }
}
