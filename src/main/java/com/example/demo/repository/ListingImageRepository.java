package com.example.demo.repository;

import com.example.demo.entity.ListingImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ListingImageRepository extends JpaRepository<ListingImage, Long> {
    List<ListingImage> findByListingTypeAndListingIdOrderByDisplayOrderAsc(String listingType, Long listingId);
    void deleteByListingTypeAndListingId(String listingType, Long listingId);
}
