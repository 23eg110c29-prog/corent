package com.example.demo.repository;

import com.example.demo.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByListingTypeAndListingIdOrderByCreatedAtDesc(String listingType, Long listingId);
    List<Review> findByTargetUserIdOrderByCreatedAtDesc(Long targetUserId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.listingType = :type AND r.listingId = :id")
    Double getAverageRating(@Param("type") String listingType, @Param("id") Long listingId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.listingType = :type AND r.listingId = :id")
    Long getReviewCount(@Param("type") String listingType, @Param("id") Long listingId);
}
