package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.entity.ChatMessage;
import com.example.demo.entity.User;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ChatMessageRepository;
import com.example.demo.repository.InterestRequestRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
public class ChatController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ChatMessageRepository chatRepo;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private InterestRequestRepository interestRepo;

    @Autowired
    private NotificationService notify;

    private boolean canChat(Long userA, Long userB) {
        if (userA == null || userB == null) return false;
        if (interestRepo.existsAcceptedBetweenUsers(userA, userB)) return true;
        return chatRepo.existsAnyMessageBetween(userA, userB);
    }

    // REST: Get conversation history between current user and another user
    @GetMapping("/messages/{otherUserId}")
    public ResponseEntity<ApiResponse<List<ChatMessage>>> getHistory(
            Authentication auth, @PathVariable Long otherUserId) {
        User user = userRepo.findByPhone(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!canChat(user.getId(), otherUserId)) {
            throw new BadRequestException("You can only chat after your request is accepted");
        }

        return ResponseEntity.ok(ApiResponse.success("Chat history",
                chatRepo.findConversation(user.getId(), otherUserId)));
    }

    // REST: Get list of active conversations (contacts)
    @GetMapping("/messages/contacts")
    public ResponseEntity<ApiResponse<List<User>>> getContacts(Authentication auth) {
        User user = userRepo.findByPhone(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        List<Long> fromChats = chatRepo.findUserContactIds(user.getId());
        List<Long> fromAccepted = interestRepo.findAcceptedInterestPartnerIds(user.getId());
        Set<Long> merged = new LinkedHashSet<>(fromChats);
        merged.addAll(fromAccepted);
        List<User> contacts = userRepo.findAllById(new ArrayList<>(merged));

        return ResponseEntity.ok(ApiResponse.success("Contacts", contacts));
    }

    // WebSocket: Handle sending messages
    // Client sends to /app/chat.send
    @MessageMapping("/chat.send")
    public void sendMessage(@Payload Map<String, Object> payload) {
        Long senderId = Long.valueOf(payload.get("senderId").toString());
        Long receiverId = Long.valueOf(payload.get("receiverId").toString());
        String content = (String) payload.get("content");

        User sender = userRepo.findById(senderId).orElse(null);
        User receiver = userRepo.findById(receiverId).orElse(null);

        if (sender != null && receiver != null && canChat(senderId, receiverId)) {
            ChatMessage msg = new ChatMessage();
            msg.setSender(sender);
            msg.setReceiver(receiver);
            msg.setContent(content);
            msg.setTimestamp(LocalDateTime.now());
            msg = chatRepo.save(msg);

            // Notify receiver (User-specific topic)
            messagingTemplate.convertAndSendToUser(
                receiver.getPhone(), "/queue/messages", msg);
            
            // Notification for background alert
            notify.send(receiver, "💬 New Message", 
                sender.getName() + ": " + (content.length() > 30 ? content.substring(0, 30) + "..." : content), 
                "MESSAGE", "/messages");

            // Notify sender (for sync across multiple devices/tabs)
            messagingTemplate.convertAndSendToUser(
                sender.getPhone(), "/queue/messages", msg);
        }
    }
}
