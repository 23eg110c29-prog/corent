package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.entity.Favorite;
import com.example.demo.entity.User;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.FavoriteRepository;
import com.example.demo.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/favorites")
public class FavoriteController {

    @Autowired
    private FavoriteRepository favoriteRepository;

    @Autowired
    private UserRepository userRepository;

    private Long getUserId(Authentication auth) {
        return userRepository.findByPhone(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"))
                .getId();
    }

    @PostMapping("/toggle")
    public ResponseEntity<ApiResponse<Map<String, Object>>> toggle(
            Authentication auth, @RequestBody Map<String, Object> body) {
        Long userId = getUserId(auth);
        String listingType = (String) body.get("listingType");
        Long listingId = Long.valueOf(body.get("listingId").toString());

        Optional<Favorite> existing = favoriteRepository
                .findByUserIdAndListingTypeAndListingId(userId, listingType, listingId);

        Map<String, Object> result = new HashMap<>();
        if (existing.isPresent()) {
            favoriteRepository.delete(existing.get());
            result.put("favorited", false);
        } else {
            Favorite fav = new Favorite();
            fav.setUserId(userId);
            fav.setListingType(listingType);
            fav.setListingId(listingId);
            favoriteRepository.save(fav);
            result.put("favorited", true);
        }
        return ResponseEntity.ok(ApiResponse.success("Toggled", result));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Favorite>>> getMyFavorites(Authentication auth) {
        Long userId = getUserId(auth);
        return ResponseEntity.ok(ApiResponse.success("My favorites",
                favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId)));
    }

    @GetMapping("/check")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> check(
            Authentication auth,
            @RequestParam String listingType,
            @RequestParam Long listingId) {
        Long userId = getUserId(auth);
        boolean isFav = favoriteRepository.existsByUserIdAndListingTypeAndListingId(userId, listingType, listingId);
        return ResponseEntity.ok(ApiResponse.success("Check", Map.of("favorited", isFav)));
    }
}
