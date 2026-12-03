package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.WishlistDTO;
import com.furniture.furniture_backend.service.WishlistService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @PostMapping("/{productId}")
    public ResponseEntity<WishlistDTO> addToWishlist(
            @PathVariable Long productId,
            Authentication authentication) {

        WishlistDTO wishlistDTO = wishlistService.addToWishlist(
                authentication.getName(), productId);

        return ResponseEntity.status(HttpStatus.CREATED).body(wishlistDTO);
    }

    @GetMapping
    public ResponseEntity<List<WishlistDTO>> getWishlist(
            Authentication authentication) {

        return ResponseEntity.ok(
                wishlistService.getWishlist(authentication.getName()));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> removeFromWishlist(
            @PathVariable Long productId,
            Authentication authentication) {

        wishlistService.removeFromWishlist(
                authentication.getName(), productId);

        return ResponseEntity.noContent().build();
    }
}