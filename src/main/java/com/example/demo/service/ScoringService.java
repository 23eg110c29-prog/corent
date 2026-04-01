package com.example.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.entity.User;
import com.example.demo.entity.UserMovie;
import com.example.demo.repository.UserMovieRepository;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ScoringService {

    @Autowired
    private UserMovieRepository movieRepository;

    public int calculateScore(User u1, User u2) {
        return getScoreWithReason(u1, u2).getScore();
    }

    public ScoreResult getScoreWithReason(User u1, User u2) {

        int totalPossible = 0;
        int score = 0;
        List<String> reasons = new ArrayList<>();

        // Budget Match (20 pts)
        if (u1.getBudgetMin() != null && u1.getBudgetMax() != null
                && u2.getBudgetMin() != null && u2.getBudgetMax() != null) {
            totalPossible += 20;
            if (u1.getBudgetMin() <= u2.getBudgetMax() &&
                u2.getBudgetMin() <= u1.getBudgetMax()) {
                score += 20;
                reasons.add("Budget compatible");
            }
        }

        // Food Preference (10 pts)
        if (u1.getFoodPreference() != null && u2.getFoodPreference() != null) {
            totalPossible += 10;
            if (Objects.equals(u1.getFoodPreference(), u2.getFoodPreference())) {
                score += 10;
                reasons.add("Same food preference");
            }
        }

        // Drinking (10 pts)
        if (u1.getDrinking() != null && u2.getDrinking() != null) {
            totalPossible += 10;
            if (Objects.equals(u1.getDrinking(), u2.getDrinking())) {
                score += 10;
                reasons.add("Same drinking habit");
            }
        }

        // Smoking (10 pts)
        if (u1.getSmoking() != null && u2.getSmoking() != null) {
            totalPossible += 10;
            if (Objects.equals(u1.getSmoking(), u2.getSmoking())) {
                score += 10;
                reasons.add("Same smoking habit");
            }
        }

        // Sleep Schedule (10 pts)
        if (u1.getSleepSchedule() != null && u2.getSleepSchedule() != null) {
            totalPossible += 10;
            if (Objects.equals(u1.getSleepSchedule(), u2.getSleepSchedule())) {
                score += 10;
                reasons.add("Same sleep schedule");
            }
        }

        // Cleanliness (10 pts)
        if (u1.getCleanliness() != null && u2.getCleanliness() != null) {
            totalPossible += 10;
            if (Objects.equals(u1.getCleanliness(), u2.getCleanliness())) {
                score += 10;
                reasons.add("Same cleanliness level");
            }
        }

        // Movies Match (20 pts)
        List<UserMovie> m1 = movieRepository.findByUserId(u1.getId());
        List<UserMovie> m2 = movieRepository.findByUserId(u2.getId());

        if (!m1.isEmpty() && !m2.isEmpty()) {
            totalPossible += 20;

            Set<String> movies1 = m1.stream()
                    .map(m -> m.getMovieName().toLowerCase())
                    .collect(Collectors.toSet());

            Set<String> movies2 = m2.stream()
                    .map(m -> m.getMovieName().toLowerCase())
                    .collect(Collectors.toSet());

            movies1.retainAll(movies2);

            if (!movies1.isEmpty()) {
                score += 20;
                reasons.add("Common movies: " + String.join(", ", movies1));
            }
        }

        // Location — Haversine formula (20 pts)
        if (u1.getLatitude() != null && u1.getLongitude() != null
                && u2.getLatitude() != null && u2.getLongitude() != null) {
            totalPossible += 20;
            double distanceKm = haversineDistance(
                    u1.getLatitude(), u1.getLongitude(),
                    u2.getLatitude(), u2.getLongitude()
            );

            if (distanceKm < 5.0) {
                score += 20;
                reasons.add(String.format("Location nearby (%.1f km)", distanceKm));
            } else if (distanceKm < 15.0) {
                score += 10;
                reasons.add(String.format("Location in range (%.1f km)", distanceKm));
            }
        }

        // Normalize to percentage (0-100)
        int percentage = (totalPossible > 0) ? (int) Math.round((score * 100.0) / totalPossible) : 0;

        return new ScoreResult(percentage, reasons);
    }

    /**
     * Haversine formula to calculate distance between two lat/lng points in km.
     */
    private double haversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371.0; // Earth radius in km

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    // Helper class
    public static class ScoreResult {
        private int score;
        private List<String> reasons;

        public ScoreResult(int score, List<String> reasons) {
            this.score = score;
            this.reasons = reasons;
        }

        public int getScore() { return score; }
        public List<String> getReasons() { return reasons; }
    }
}