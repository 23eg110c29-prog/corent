package com.example.demo.repository;

import com.example.demo.entity.RoomVacancy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RoomVacancyRepository extends JpaRepository<RoomVacancy, Long> {

    List<RoomVacancy> findByActiveTrueOrderByCreatedAtDesc();

    List<RoomVacancy> findByPostedByIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT v FROM RoomVacancy v WHERE v.active = true " +
           "AND (:location IS NULL OR LOWER(v.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "AND (:minRent IS NULL OR v.rent >= :minRent) " +
           "AND (:maxRent IS NULL OR v.rent <= :maxRent) " +
           "AND (:roomType IS NULL OR v.roomType = :roomType) " +
           "AND (:genderPreference IS NULL OR v.genderPreference = :genderPreference OR v.genderPreference = 'any') " +
           "ORDER BY v.createdAt DESC")
    List<RoomVacancy> searchVacancies(
            @Param("location") String location,
            @Param("minRent") Integer minRent,
            @Param("maxRent") Integer maxRent,
            @Param("roomType") String roomType,
            @Param("genderPreference") String genderPreference);
}
