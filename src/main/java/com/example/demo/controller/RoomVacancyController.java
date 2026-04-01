package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.entity.RoomVacancy;
import com.example.demo.service.FileUploadService;
import com.example.demo.service.RoomVacancyService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/vacancies")
public class RoomVacancyController {

    @Autowired
    private RoomVacancyService vacancyService;

    @Autowired
    private FileUploadService fileUploadService;

    @PostMapping
    public ResponseEntity<ApiResponse<RoomVacancy>> create(
            Authentication auth, @RequestBody RoomVacancy vacancy) {
        RoomVacancy created = vacancyService.create(auth.getName(), vacancy);
        return ResponseEntity.ok(ApiResponse.success("Vacancy posted", created));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<RoomVacancy>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success("All vacancies", vacancyService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RoomVacancy>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Vacancy details", vacancyService.getById(id)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<RoomVacancy>>> getMyVacancies(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("My vacancies", vacancyService.getMyVacancies(auth.getName())));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<RoomVacancy>>> search(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Integer minRent,
            @RequestParam(required = false) Integer maxRent,
            @RequestParam(required = false) String roomType,
            @RequestParam(required = false) String genderPreference) {
        return ResponseEntity.ok(ApiResponse.success("Search results",
                vacancyService.search(location, minRent, maxRent, roomType, genderPreference)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<RoomVacancy>> update(
            Authentication auth, @PathVariable Long id, @RequestBody RoomVacancy updates) {
        return ResponseEntity.ok(ApiResponse.success("Vacancy updated",
                vacancyService.update(auth.getName(), id, updates)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(Authentication auth, @PathVariable Long id) {
        vacancyService.delete(auth.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Vacancy deleted", null));
    }

    @PostMapping("/{id}/image")
    public ResponseEntity<ApiResponse<RoomVacancy>> uploadImage(
            Authentication auth, @PathVariable Long id, @RequestParam("file") MultipartFile file) {
        String imageUrl = fileUploadService.uploadImage(file);
        RoomVacancy vacancy = vacancyService.getById(id);
        RoomVacancy updates = new RoomVacancy();
        updates.setImageUrl(imageUrl);
        RoomVacancy updated = vacancyService.update(auth.getName(), id, updates);
        return ResponseEntity.ok(ApiResponse.success("Image uploaded", updated));
    }
}
