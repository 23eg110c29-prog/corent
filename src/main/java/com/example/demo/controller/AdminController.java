package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.entity.Property;
import com.example.demo.entity.RoomVacancy;
import com.example.demo.entity.User;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.PropertyRepository;
import com.example.demo.repository.RoomVacancyRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.InterestRequestRepository;
import com.example.demo.repository.ReviewRepository;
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
@RequestMapping("/admin")
public class AdminController {

    @Autowired private UserRepository userRepo;
    @Autowired private RoomVacancyRepository vacancyRepo;
    @Autowired private PropertyRepository propertyRepo;
    @Autowired private InterestRequestRepository interestRepo;
    @Autowired private ReviewRepository reviewRepo;
    @Autowired private NotificationService notify;

    // One-time initialization to make the first user an admin
    @PostMapping("/init")
    public ResponseEntity<ApiResponse<User>> initAdmin(Authentication auth) {
        User user = userRepo.findByPhone(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        // Only allow if no admins exist or if current user is already admin
        long adminCount = userRepo.findAll().stream().filter(u -> "ADMIN".equals(u.getRole())).count();
        if (adminCount == 0) {
            user.setRole("ADMIN");
            return ResponseEntity.ok(ApiResponse.success("Admin initialized!", userRepo.save(user)));
        }
        throw new BadRequestException("Admin already exists");
    }

    private void checkAdmin(Authentication auth) {
        User user = userRepo.findByPhone(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!"ADMIN".equals(user.getRole())) {
            throw new BadRequestException("Admin access required");
        }
    }

    // ===== STATS =====
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> stats(Authentication auth) {
        checkAdmin(auth);
        Map<String, Object> data = new HashMap<>();
        data.put("totalUsers", userRepo.count());
        data.put("totalVacancies", vacancyRepo.count());
        data.put("totalProperties", propertyRepo.count());
        data.put("totalRequests", interestRepo.count());
        data.put("totalReviews", reviewRepo.count());
        return ResponseEntity.ok(ApiResponse.success("Admin stats", data));
    }

    // ===== USERS =====
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<User>>> allUsers(Authentication auth) {
        checkAdmin(auth);
        return ResponseEntity.ok(ApiResponse.success("All users", userRepo.findAll()));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<String>> deleteUser(Authentication auth, @PathVariable Long id) {
        checkAdmin(auth);
        userRepo.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted", null));
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<ApiResponse<User>> setRole(
            Authentication auth, @PathVariable Long id, @RequestBody Map<String, String> body) {
        checkAdmin(auth);
        User user = userRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setRole(body.getOrDefault("role", "USER"));
        return ResponseEntity.ok(ApiResponse.success("Role updated", userRepo.save(user)));
    }

    // ===== VERIFY VACANCIES =====
    @GetMapping("/vacancies")
    public ResponseEntity<ApiResponse<List<RoomVacancy>>> allVacancies(Authentication auth) {
        checkAdmin(auth);
        return ResponseEntity.ok(ApiResponse.success("All vacancies", vacancyRepo.findAll()));
    }

    @PutMapping("/vacancies/{id}/verify")
    public ResponseEntity<ApiResponse<RoomVacancy>> verifyVacancy(Authentication auth, @PathVariable Long id) {
        checkAdmin(auth);
        RoomVacancy v = vacancyRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found"));
        v.setVerified(true);
        v.setVerifiedAt(LocalDateTime.now());
        vacancyRepo.save(v);
        
        notify.send(v.getPostedBy(), "✅ Room Verified!", "Your listing '" + v.getTitle() + "' has been verified by admin.", "SUCCESS", "/vacancies");
        
        return ResponseEntity.ok(ApiResponse.success("Vacancy verified", v));
    }

    @PutMapping("/vacancies/{id}/unverify")
    public ResponseEntity<ApiResponse<RoomVacancy>> unverifyVacancy(Authentication auth, @PathVariable Long id) {
        checkAdmin(auth);
        RoomVacancy v = vacancyRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found"));
        v.setVerified(false);
        v.setVerifiedAt(null);
        return ResponseEntity.ok(ApiResponse.success("Verification removed", vacancyRepo.save(v)));
    }

    @DeleteMapping("/vacancies/{id}")
    public ResponseEntity<ApiResponse<String>> deleteVacancy(Authentication auth, @PathVariable Long id) {
        checkAdmin(auth);
        vacancyRepo.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Vacancy deleted", null));
    }

    // ===== VERIFY PROPERTIES =====
    @GetMapping("/properties")
    public ResponseEntity<ApiResponse<List<Property>>> allProperties(Authentication auth) {
        checkAdmin(auth);
        return ResponseEntity.ok(ApiResponse.success("All properties", propertyRepo.findAll()));
    }

    @PutMapping("/properties/{id}/verify")
    public ResponseEntity<ApiResponse<Property>> verifyProperty(Authentication auth, @PathVariable Long id) {
        checkAdmin(auth);
        Property p = propertyRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        p.setVerified(true);
        p.setVerifiedAt(LocalDateTime.now());
        propertyRepo.save(p);

        notify.send(p.getPostedBy(), "✅ Property Verified!", "Your property '" + p.getTitle() + "' has been verified by admin.", "SUCCESS", "/properties");

        return ResponseEntity.ok(ApiResponse.success("Property verified", p));
    }

    @PutMapping("/properties/{id}/unverify")
    public ResponseEntity<ApiResponse<Property>> unverifyProperty(Authentication auth, @PathVariable Long id) {
        checkAdmin(auth);
        Property p = propertyRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        p.setVerified(false);
        p.setVerifiedAt(null);
        return ResponseEntity.ok(ApiResponse.success("Verification removed", propertyRepo.save(p)));
    }

    @DeleteMapping("/properties/{id}")
    public ResponseEntity<ApiResponse<String>> deleteProperty(Authentication auth, @PathVariable Long id) {
        checkAdmin(auth);
        propertyRepo.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Property deleted", null));
    }
}
