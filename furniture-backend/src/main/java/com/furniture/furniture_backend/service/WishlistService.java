package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.WishlistDTO;
import com.furniture.furniture_backend.entity.*;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import com.furniture.furniture_backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public WishlistService(
            WishlistRepository wishlistRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public WishlistDTO addToWishlist(String email, Long productId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found"));

        if (!product.isActive()) {
            throw new IllegalArgumentException("Product is not available");
        }

        if (wishlistRepository.existsByUserIdAndProductId(
                user.getId(), productId)) {
            throw new IllegalArgumentException(
                    "Product already exists in wishlist");
        }

        Wishlist wishlist = new Wishlist();
        wishlist.setUser(user);
        wishlist.setProduct(product);

        Wishlist savedWishlist = wishlistRepository.save(wishlist);

        return mapToDTO(savedWishlist);
    }

    @Transactional(readOnly = true)
    public List<WishlistDTO> getWishlist(String email) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return wishlistRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional
    public void removeFromWishlist(String email, Long productId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Wishlist wishlist = wishlistRepository
                .findByUserIdAndProductId(user.getId(), productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found in wishlist"));

        wishlistRepository.delete(wishlist);
    }

    private WishlistDTO mapToDTO(Wishlist wishlist) {

        WishlistDTO dto = new WishlistDTO();

        Product product = wishlist.getProduct();

        dto.setId(wishlist.getId());
        dto.setProductId(product.getId());
        dto.setProductName(product.getName());
        dto.setPrice(product.getPrice());
        dto.setCreatedAt(wishlist.getCreatedAt());

        if (product.getImages() != null
                && !product.getImages().isEmpty()) {
            dto.setProductImage(
                    product.getImages().get(0).getImageUrl()
            );
        }

        return dto;
    }
}