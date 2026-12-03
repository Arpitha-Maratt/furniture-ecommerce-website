package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.AddToCartRequest;
import com.furniture.furniture_backend.dto.CartDTO;
import com.furniture.furniture_backend.dto.UpdateCartItemRequest;
import com.furniture.furniture_backend.service.CartService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @PostMapping("/items")
    public ResponseEntity<CartDTO> addToCart(
            Authentication authentication,
            @Valid @RequestBody AddToCartRequest request) {

        return ResponseEntity.ok(
                cartService.addToCart(authentication.getName(), request)
        );
    }

    @GetMapping
    public ResponseEntity<CartDTO> getCart(
            Authentication authentication) {

        return ResponseEntity.ok(
                cartService.getCart(authentication.getName())
        );
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartDTO> updateCartItem(
            Authentication authentication,
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest request) {

        return ResponseEntity.ok(
                cartService.updateCartItem(
                        authentication.getName(), itemId, request)
        );
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartDTO> removeCartItem(
            Authentication authentication,
            @PathVariable Long itemId) {

        return ResponseEntity.ok(
                cartService.removeCartItem(authentication.getName(), itemId)
        );
    }

    @DeleteMapping
    public ResponseEntity<CartDTO> clearCart(
            Authentication authentication) {

        return ResponseEntity.ok(
                cartService.clearCart(authentication.getName())
        );
    }
}