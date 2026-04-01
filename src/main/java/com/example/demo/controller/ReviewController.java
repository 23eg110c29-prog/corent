package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.entity.Review;
import com.example.demo.entity.User;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ReviewRepository;
import com.example.demo.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/reviews")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<Review>> create(
            Authentication auth, @RequestBody Map<String, Object> body) {
        User reviewer = userRepository.findByPhone(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Review review = new Review();
        review.setReviewer(reviewer);
        review.setRating(Integer.parseInt(body.get("rating").toString()));
        review.setComment((String) body.getOrDefault("comment", ""));

        if (body.containsKey("targetUserId"))
            review.setTargetUserId(Long.valueOf(body.get("targetUserId").toString()));
        if (body.containsKey("listingType"))
            review.setListingType((String) body.get("listingType"));
        if (body.containsKey("listingId"))
            review.setListingId(Long.valueOf(body.get("listingId").toString()));

        return ResponseEntity.ok(ApiResponse.success("Review posted", reviewRepository.save(review)));
    }

    @GetMapping("/listing")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getListingReviews(
            @RequestParam String listingType, @RequestParam Long listingId) {
        List<Review> reviews = reviewRepository
                .findByListingTypeAndListingIdOrderByCreatedAtDesc(listingType, listingId);
        Double avg = reviewRepository.getAverageRating(listingType, listingId);
        Long count = reviewRepository.getReviewCount(listingType, listingId);

        Map<String, Object> result = new HashMap<>();
        result.put("reviews", reviews);
        result.put("averageRating", avg != null ? Math.round(avg * 10.0) / 10.0 : 0);
        result.put("totalReviews", count);
        return ResponseEntity.ok(ApiResponse.success("Listing reviews", result));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<Review>>> getUserReviews(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("User reviews",
                reviewRepository.findByTargetUserIdOrderByCreatedAtDesc(userId)));
    }
}
