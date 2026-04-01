package com.example.demo.service;

import com.example.demo.entity.User;
import com.example.demo.repository.UserMovieRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ScoringServiceTest {

    @Mock
    private UserMovieRepository movieRepository;

    @InjectMocks
    private ScoringService scoringService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    private User createUser(Long id) {
        User u = new User();
        u.setId(id);
        u.setName("User" + id);
        u.setPhone(id + "000000000");
        return u;
    }

    @Test
    @DisplayName("Budget compatible users get 20 points")
    void testBudgetMatch() {
        User u1 = createUser(1L);
        u1.setBudgetMin(5000);
        u1.setBudgetMax(10000);

        User u2 = createUser(2L);
        u2.setBudgetMin(8000);
        u2.setBudgetMax(12000);

        when(movieRepository.findByUserId(anyLong())).thenReturn(Collections.emptyList());

        ScoringService.ScoreResult result = scoringService.getScoreWithReason(u1, u2);

        assertTrue(result.getScore() > 0);
        assertTrue(result.getReasons().contains("Budget compatible"));
    }

    @Test
    @DisplayName("Incompatible budgets get 0 for budget")
    void testBudgetMismatch() {
        User u1 = createUser(1L);
        u1.setBudgetMin(5000);
        u1.setBudgetMax(7000);

        User u2 = createUser(2L);
        u2.setBudgetMin(15000);
        u2.setBudgetMax(20000);

        when(movieRepository.findByUserId(anyLong())).thenReturn(Collections.emptyList());

        ScoringService.ScoreResult result = scoringService.getScoreWithReason(u1, u2);

        assertFalse(result.getReasons().contains("Budget compatible"));
    }

    @Test
    @DisplayName("Same food preference gives score")
    void testFoodMatch() {
        User u1 = createUser(1L);
        u1.setFoodPreference("veg");

        User u2 = createUser(2L);
        u2.setFoodPreference("veg");

        when(movieRepository.findByUserId(anyLong())).thenReturn(Collections.emptyList());

        ScoringService.ScoreResult result = scoringService.getScoreWithReason(u1, u2);

        assertTrue(result.getReasons().contains("Same food preference"));
    }

    @Test
    @DisplayName("Same drinking habit gives score")
    void testDrinkingMatch() {
        User u1 = createUser(1L);
        u1.setDrinking(true);

        User u2 = createUser(2L);
        u2.setDrinking(true);

        when(movieRepository.findByUserId(anyLong())).thenReturn(Collections.emptyList());

        ScoringService.ScoreResult result = scoringService.getScoreWithReason(u1, u2);

        assertTrue(result.getReasons().contains("Same drinking habit"));
    }

    @Test
    @DisplayName("Same smoking habit gives score")
    void testSmokingMatch() {
        User u1 = createUser(1L);
        u1.setSmoking(false);

        User u2 = createUser(2L);
        u2.setSmoking(false);

        when(movieRepository.findByUserId(anyLong())).thenReturn(Collections.emptyList());

        ScoringService.ScoreResult result = scoringService.getScoreWithReason(u1, u2);

        assertTrue(result.getReasons().contains("Same smoking habit"));
    }

    @Test
    @DisplayName("Nearby locations give score using Haversine")
    void testLocationNearby() {
        User u1 = createUser(1L);
        u1.setLatitude(17.385);
        u1.setLongitude(78.486);

        User u2 = createUser(2L);
        u2.setLatitude(17.386);
        u2.setLongitude(78.487);

        when(movieRepository.findByUserId(anyLong())).thenReturn(Collections.emptyList());

        ScoringService.ScoreResult result = scoringService.getScoreWithReason(u1, u2);

        assertTrue(result.getReasons().stream().anyMatch(r -> r.contains("Location nearby")));
    }

    @Test
    @DisplayName("Null fields are handled gracefully")
    void testNullFieldsHandled() {
        User u1 = createUser(1L); // All preference fields are null
        User u2 = createUser(2L);

        when(movieRepository.findByUserId(anyLong())).thenReturn(Collections.emptyList());

        // Should not throw any exception
        ScoringService.ScoreResult result = scoringService.getScoreWithReason(u1, u2);

        assertNotNull(result);
        assertEquals(0, result.getScore());
    }

    @Test
    @DisplayName("Perfect match returns 100%")
    void testPerfectMatch() {
        User u1 = createUser(1L);
        u1.setBudgetMin(5000);
        u1.setBudgetMax(10000);
        u1.setFoodPreference("veg");
        u1.setDrinking(false);
        u1.setSmoking(false);
        u1.setSleepSchedule("early");
        u1.setCleanliness("high");
        u1.setLatitude(17.385);
        u1.setLongitude(78.486);

        User u2 = createUser(2L);
        u2.setBudgetMin(6000);
        u2.setBudgetMax(9000);
        u2.setFoodPreference("veg");
        u2.setDrinking(false);
        u2.setSmoking(false);
        u2.setSleepSchedule("early");
        u2.setCleanliness("high");
        u2.setLatitude(17.386);
        u2.setLongitude(78.487);

        when(movieRepository.findByUserId(anyLong())).thenReturn(Collections.emptyList());

        ScoringService.ScoreResult result = scoringService.getScoreWithReason(u1, u2);

        // All criteria matched (except movies — no data), should be 100%
        assertEquals(100, result.getScore());
    }
}
