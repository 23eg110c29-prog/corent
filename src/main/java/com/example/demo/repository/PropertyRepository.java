package com.example.demo.repository;

import com.example.demo.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long> {

    List<Property> findByAvailableTrueOrderByCreatedAtDesc();

    List<Property> findByPostedByIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT p FROM Property p WHERE p.available = true " +
           "AND (:city IS NULL OR LOWER(p.city) LIKE LOWER(CONCAT('%', :city, '%'))) " +
           "AND (:location IS NULL OR LOWER(p.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "AND (:minRent IS NULL OR p.rent >= :minRent) " +
           "AND (:maxRent IS NULL OR p.rent <= :maxRent) " +
           "AND (:bhkType IS NULL OR p.bhkType = :bhkType) " +
           "AND (:propertyType IS NULL OR p.propertyType = :propertyType) " +
           "AND (:furnished IS NULL OR p.furnished = :furnished) " +
           "ORDER BY p.createdAt DESC")
    List<Property> searchProperties(
            @Param("city") String city,
            @Param("location") String location,
            @Param("minRent") Integer minRent,
            @Param("maxRent") Integer maxRent,
            @Param("bhkType") String bhkType,
            @Param("propertyType") String propertyType,
            @Param("furnished") String furnished);
}
