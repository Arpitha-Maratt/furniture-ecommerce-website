
package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.entity.RewardTransaction;
import com.furniture.furniture_backend.service.RewardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rewards")
public class RewardController {

    private final RewardService rewardService;

    public RewardController(RewardService rewardService) {
        this.rewardService = rewardService;
    }

    @GetMapping("/balance")
    public ResponseEntity<Map<String, Integer>> getRewardBalance(
            Authentication authentication) {

        int availablePoints = rewardService.getAvailablePoints(
                getUserId(authentication));

        return ResponseEntity.ok(
                Map.of("availablePoints", availablePoints));
    }

    @GetMapping("/history")
    public ResponseEntity<List<RewardTransaction>> getRewardHistory(
            Authentication authentication) {

        return ResponseEntity.ok(
                rewardService.getRewardHistory(
                        getUserId(authentication)));
    }

    private Long getUserId(Authentication authentication) {
        return rewardService.getUserIdByEmail(authentication.getName());
    }
}
