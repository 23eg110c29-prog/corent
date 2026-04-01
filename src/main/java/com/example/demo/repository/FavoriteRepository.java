package com.example.demo.repository;

import com.example.demo.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Favorite> findByUserIdAndListingType(Long userId, String listingType);
    Optional<Favorite> findByUserIdAndListingTypeAndListingId(Long userId, String listingType, Long listingId);
    boolean existsByUserIdAndListingTypeAndListingId(Long userId, String listingType, Long listingId);
}
