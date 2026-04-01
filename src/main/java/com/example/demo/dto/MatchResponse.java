package com.example.demo.dto;

import com.example.demo.entity.User;
import java.util.List;

public class MatchResponse {

    private User user;
    private int score;
    private List<String> reasons;

    public MatchResponse(User user, int score, List<String> reasons) {
        this.user = user;
        this.score = score;
        this.reasons = reasons;
    }

    public User getUser() {
        return user;
    }

    public int getScore() {
        return score;
    }

    public List<String> getReasons() {
        return reasons;
    }
}