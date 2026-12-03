
package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.ReviewDTO;
import com.furniture.furniture_backend.dto.ReviewRequest;
import com.furniture.furniture_backend.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.furniture.furniture_backend.dto.UpdateReviewRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    public ReviewDTO createReview(
            @Valid @RequestBody ReviewRequest request,
            Authentication authentication) {

        return reviewService.createReview(
                authentication.getName(), request);
    }

    @GetMapping("/products/{productId}")
    public List<ReviewDTO> getProductReviews(
            @PathVariable Long productId) {

        return reviewService.getProductReviews(productId);
    }

    @PutMapping("/{reviewId}")
    public ReviewDTO updateReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody UpdateReviewRequest request,
            Authentication authentication) {

        return reviewService.updateReview(
                authentication.getName(),
                reviewId,
                request);
    }

    @DeleteMapping("/{reviewId}")
    public void deleteReview(
            @PathVariable Long reviewId,
            Authentication authentication) {

        reviewService.deleteReview(
                authentication.getName(),
                reviewId);
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ReviewDTO>> getAllReviews() {
        return ResponseEntity.ok(reviewService.getAllReviews());
    }

    @DeleteMapping("/admin/{reviewId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteReviewAsAdmin(
            @PathVariable Long reviewId) {

        reviewService.deleteReviewAsAdmin(reviewId);
        return ResponseEntity.noContent().build();
    }
}
