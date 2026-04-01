package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.entity.Property;
import com.example.demo.service.FileUploadService;
import com.example.demo.service.PropertyService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/properties")
public class PropertyController {

    @Autowired
    private PropertyService propertyService;

    @Autowired
    private FileUploadService fileUploadService;

    @PostMapping
    public ResponseEntity<ApiResponse<Property>> create(
            Authentication auth, @RequestBody Property property) {
        Property created = propertyService.create(auth.getName(), property);
        return ResponseEntity.ok(ApiResponse.success("Property listed", created));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Property>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success("All properties", propertyService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Property>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Property details", propertyService.getById(id)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<Property>>> getMyProperties(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("My properties",
                propertyService.getMyProperties(auth.getName())));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<Property>>> search(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Integer minRent,
            @RequestParam(required = false) Integer maxRent,
            @RequestParam(required = false) String bhkType,
            @RequestParam(required = false) String propertyType,
            @RequestParam(required = false) String furnished) {
        return ResponseEntity.ok(ApiResponse.success("Search results",
                propertyService.search(city, location, minRent, maxRent, bhkType, propertyType, furnished)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Property>> update(
            Authentication auth, @PathVariable Long id, @RequestBody Property updates) {
        return ResponseEntity.ok(ApiResponse.success("Property updated",
                propertyService.update(auth.getName(), id, updates)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(Authentication auth, @PathVariable Long id) {
        propertyService.delete(auth.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Property deleted", null));
    }

    @PostMapping("/{id}/image")
    public ResponseEntity<ApiResponse<Property>> uploadImage(
            Authentication auth, @PathVariable Long id, @RequestParam("file") MultipartFile file) {
        String imageUrl = fileUploadService.uploadImage(file);
        Property updates = new Property();
        updates.setImageUrl(imageUrl);
        Property updated = propertyService.update(auth.getName(), id, updates);
        return ResponseEntity.ok(ApiResponse.success("Image uploaded", updated));
    }
}
