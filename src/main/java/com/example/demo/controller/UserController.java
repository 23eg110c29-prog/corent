package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.dto.MatchResponse;
import com.example.demo.entity.User;
import com.example.demo.entity.UserMovie;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.UserMovieRepository;
import com.example.demo.service.MatchingService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserMovieRepository movieRepository;

    @Autowired
    private MatchingService matchingService;

    // Get All Users
    @GetMapping
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(userRepository.findAll()));
    }

    // Get Single User
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> getUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));
        return ResponseEntity.ok(ApiResponse.success(user));
    }

    // Update User Profile
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> updateUser(@PathVariable Long id, @RequestBody User updates) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));

        if (updates.getName() != null) user.setName(updates.getName());
        if (updates.getPreferredLocation() != null) user.setPreferredLocation(updates.getPreferredLocation());
        if (updates.getBudgetMin() != null) user.setBudgetMin(updates.getBudgetMin());
        if (updates.getBudgetMax() != null) user.setBudgetMax(updates.getBudgetMax());
        if (updates.getMoveInDate() != null) user.setMoveInDate(updates.getMoveInDate());
        if (updates.getSmoking() != null) user.setSmoking(updates.getSmoking());
        if (updates.getDrinking() != null) user.setDrinking(updates.getDrinking());
        if (updates.getSleepSchedule() != null) user.setSleepSchedule(updates.getSleepSchedule());
        if (updates.getCleanliness() != null) user.setCleanliness(updates.getCleanliness());
        if (updates.getFoodPreference() != null) user.setFoodPreference(updates.getFoodPreference());
        if (updates.getLatitude() != null) user.setLatitude(updates.getLatitude());
        if (updates.getLongitude() != null) user.setLongitude(updates.getLongitude());

        user = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Profile updated", user));
    }

    // Delete User
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User not found with ID: " + id);
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted", null));
    }

    // Add Movie
    @PostMapping("/movie")
    public ResponseEntity<ApiResponse<UserMovie>> addMovie(@RequestBody UserMovie movie) {
        return ResponseEntity.ok(ApiResponse.success(movieRepository.save(movie)));
    }

    // Get Matches
    @GetMapping("/match/{userId}")
    public ResponseEntity<ApiResponse<List<MatchResponse>>> getMatches(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(matchingService.findMatches(userId)));
    }
}