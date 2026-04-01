package com.example.demo.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.entity.User;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.UserRepository;
import com.example.demo.dto.MatchResponse;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MatchingService {

    private static final Logger log = LoggerFactory.getLogger(MatchingService.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ScoringService scoringService;

    public List<MatchResponse> findMatches(Long userId) {

        log.info("Finding matches for user ID: {}", userId);

        User current = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        List<MatchResponse> matches = userRepository.findAll().stream()
                .filter(u -> !u.getId().equals(userId))
                .map(u -> {
                    ScoringService.ScoreResult result =
                            scoringService.getScoreWithReason(current, u);
                    return new MatchResponse(u, result.getScore(), result.getReasons());
                })
                .sorted((a, b) -> b.getScore() - a.getScore())
                .filter(m -> m.getScore() >= 20)
                .limit(10)
                .collect(Collectors.toList());

        log.info("Found {} matches for user ID: {}", matches.size(), userId);
        return matches;
    }
}