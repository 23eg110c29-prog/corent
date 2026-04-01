package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.entity.InterestRequest;
import com.example.demo.entity.Property;
import com.example.demo.entity.RoomVacancy;
import com.example.demo.entity.User;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.InterestRequestRepository;
import com.example.demo.repository.PropertyRepository;
import com.example.demo.repository.RoomVacancyRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/interests")
public class InterestController {

    @Autowired
    private InterestRequestRepository interestRepo;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notify;

    @Autowired
    private RoomVacancyRepository vacancyRepo;

    @Autowired
    private PropertyRepository propertyRepo;

    private User getUser(Authentication auth) {
        return userRepository.findByPhone(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<InterestRequest>> sendInterest(
            Authentication auth, @RequestBody Map<String, Object> body) {
        User sender = getUser(auth);
        String listingType = (String) body.get("listingType");
        String message = (String) body.getOrDefault("message", "");

        // Roommate match → chat request (no listing; receiver is the matched user)
        if ("match".equalsIgnoreCase(listingType)) {
            Object rid = body.get("receiverId");
            if (rid == null) {
                throw new BadRequestException("receiverId is required for match requests");
            }
            Long receiverId = Long.valueOf(rid.toString());
            User receiver = userRepository.findById(receiverId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            if (sender.getId().equals(receiver.getId())) {
                throw new BadRequestException("You can't send a chat request to yourself");
            }
            if (interestRepo.existsAcceptedBetweenUsers(sender.getId(), receiver.getId())) {
                throw new BadRequestException("You're already connected — open Messages to chat");
            }
            if (interestRepo.existsPendingMatchRequest(sender.getId(), receiver.getId())) {
                throw new BadRequestException("A chat request is already pending for this person");
            }

            InterestRequest req = new InterestRequest();
            req.setSender(sender);
            req.setReceiver(receiver);
            req.setListingType("match");
            req.setListingId(receiverId);
            req.setListingTitle("Roommate chat request");
            req.setMessage(message != null ? message : "");
            req.setStatus("PENDING");

            InterestRequest saved = interestRepo.save(req);
            notify.send(receiver, "💬 New chat request",
                    sender.getName() + " wants to chat after you matched on CoRent",
                    "SUCCESS", "/requests");
            return ResponseEntity.ok(ApiResponse.success("Chat request sent", saved));
        }

        Long listingId = Long.valueOf(body.get("listingId").toString());

        // Check if already sent
        if (interestRepo.existsBySenderIdAndListingTypeAndListingId(sender.getId(), listingType, listingId)) {
            throw new BadRequestException("You've already sent an interest for this listing");
        }

        // Find listing owner
        User receiver;
        String title;
        if ("vacancy".equals(listingType)) {
            RoomVacancy v = vacancyRepo.findById(listingId)
                    .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found"));
            receiver = v.getPostedBy();
            title = v.getTitle();
        } else {
            Property p = propertyRepo.findById(listingId)
                    .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
            receiver = p.getPostedBy();
            title = p.getTitle();
        }

        if (sender.getId().equals(receiver.getId())) {
            throw new BadRequestException("You can't send interest to your own listing");
        }

        InterestRequest req = new InterestRequest();
        req.setSender(sender);
        req.setReceiver(receiver);
        req.setListingType(listingType);
        req.setListingId(listingId);
        req.setListingTitle(title);
        req.setMessage(message);
        req.setStatus("PENDING");

        InterestRequest saved = interestRepo.save(req);

        // Notify owner
        notify.send(receiver, "🤝 New Interest Request", 
            sender.getName() + " is interested in your listing: " + title, 
            "SUCCESS", "/requests");

        return ResponseEntity.ok(ApiResponse.success("Interest sent successfully", saved));
    }

    @GetMapping("/sent")
    public ResponseEntity<ApiResponse<List<InterestRequest>>> getSent(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Sent interests",
                interestRepo.findBySenderIdOrderByCreatedAtDesc(user.getId())));
    }

    @GetMapping("/received")
    public ResponseEntity<ApiResponse<List<InterestRequest>>> getReceived(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Received interests",
                interestRepo.findByReceiverIdOrderByCreatedAtDesc(user.getId())));
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<ApiResponse<InterestRequest>> accept(Authentication auth, @PathVariable Long id) {
        return respond(auth, id, "ACCEPTED");
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<InterestRequest>> reject(Authentication auth, @PathVariable Long id) {
        return respond(auth, id, "REJECTED");
    }

    private ResponseEntity<ApiResponse<InterestRequest>> respond(Authentication auth, Long id, String status) {
        User user = getUser(auth);
        InterestRequest req = interestRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        if (!req.getReceiver().getId().equals(user.getId())) {
            throw new BadRequestException("You can only respond to requests sent to you");
        }

        req.setStatus(status);
        req.setRespondedAt(LocalDateTime.now());
        InterestRequest saved = interestRepo.save(req);

        // Notify sender about the decision
        String title = status.equals("ACCEPTED") ? "✅ Request Accepted!" : "❌ Request Declined";
        String msg;
        String link = "/requests";
        if ("match".equalsIgnoreCase(req.getListingType())) {
            msg = status.equals("ACCEPTED")
                    ? "You can now chat in Messages."
                    : "Your chat request was declined.";
            if (status.equals("ACCEPTED")) {
                link = "/messages";
            }
        } else {
            msg = status.equals("ACCEPTED")
                    ? "Your request for a listing has been accepted by the owner."
                    : "Your request for a listing has been declined.";
        }

        notify.send(req.getSender(), title, msg,
            status.equals("ACCEPTED") ? "SUCCESS" : "WARNING",
            link);

        return ResponseEntity.ok(ApiResponse.success("Request " + status.toLowerCase(), saved));
    }

    @GetMapping("/check")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> check(
            Authentication auth,
            @RequestParam String listingType,
            @RequestParam Long listingId) {
        User user = getUser(auth);
        boolean sent = interestRepo.existsBySenderIdAndListingTypeAndListingId(user.getId(), listingType, listingId);
        return ResponseEntity.ok(ApiResponse.success("Check", Map.of("sent", sent)));
    }
}
