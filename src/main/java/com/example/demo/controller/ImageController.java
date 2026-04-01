package com.example.demo.controller;

import com.example.demo.dto.ApiResponse;
import com.example.demo.entity.ListingImage;
import com.example.demo.repository.ListingImageRepository;
import com.example.demo.service.FileUploadService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/images")
public class ImageController {

    @Autowired
    private ListingImageRepository imageRepository;

    @Autowired
    private FileUploadService fileUploadService;

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<List<ListingImage>>> uploadImages(
            @RequestParam String listingType,
            @RequestParam Long listingId,
            @RequestParam("files") MultipartFile[] files) {

        List<ListingImage> saved = new ArrayList<>();
        int order = 0;
        for (MultipartFile file : files) {
            String url = fileUploadService.uploadImage(file);
            ListingImage img = new ListingImage();
            img.setListingType(listingType);
            img.setListingId(listingId);
            img.setImageUrl(url);
            img.setDisplayOrder(order++);
            saved.add(imageRepository.save(img));
        }
        return ResponseEntity.ok(ApiResponse.success("Images uploaded", saved));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ListingImage>>> getImages(
            @RequestParam String listingType, @RequestParam Long listingId) {
        return ResponseEntity.ok(ApiResponse.success("Images",
                imageRepository.findByListingTypeAndListingIdOrderByDisplayOrderAsc(listingType, listingId)));
    }
}
