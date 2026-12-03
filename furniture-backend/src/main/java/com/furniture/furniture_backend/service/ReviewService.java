
package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.ReviewDTO;
import com.furniture.furniture_backend.dto.ReviewRequest;
import com.furniture.furniture_backend.dto.UpdateReviewRequest;
import com.furniture.furniture_backend.entity.Product;
import com.furniture.furniture_backend.entity.Review;
import com.furniture.furniture_backend.entity.User;
import com.furniture.furniture_backend.entity.OrderStatus;
import com.furniture.furniture_backend.repository.OrderRepository;
import com.furniture.furniture_backend.repository.ProductRepository;
import com.furniture.furniture_backend.repository.ReviewRepository;
import com.furniture.furniture_backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            OrderRepository orderRepository) {

        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public ReviewDTO createReview(String email, ReviewRequest request) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));

        boolean hasPurchased = orderRepository
                .existsByUserIdAndItemsProductIdAndStatus(
                        user.getId(),
                        product.getId(),
                        OrderStatus.DELIVERED
                );

        if (!hasPurchased) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can review this product only after it has been delivered"
            );
        }

        if (reviewRepository.existsByUserIdAndProductId(
                user.getId(), product.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already reviewed this product");
        }

        Review review = new Review();
        review.setUser(user);
        review.setProduct(product);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return mapToDTO(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public List<ReviewDTO> getAllReviews() {

        return reviewRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReviewDTO> getProductReviews(Long productId) {

        if (!productRepository.existsById(productId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Product not found");
        }

        return reviewRepository
                .findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional
    public ReviewDTO updateReview(
            String email,
            Long reviewId,
            UpdateReviewRequest request) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Review review = reviewRepository
                .findByIdAndUserId(reviewId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Review not found"));

        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return mapToDTO(reviewRepository.save(review));
    }

    private ReviewDTO mapToDTO(Review review) {

        ReviewDTO dto = new ReviewDTO();

        dto.setId(review.getId());
        dto.setUserId(review.getUser().getId());
        dto.setUserName(
                review.getUser().getFirstName() + " "
                        + review.getUser().getLastName()
        );
        dto.setProductId(review.getProduct().getId());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setCreatedAt(review.getCreatedAt());
        dto.setUpdatedAt(review.getUpdatedAt());

        return dto;
    }

    @Transactional
    public void deleteReview(String email, Long reviewId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Review review = reviewRepository
                .findByIdAndUserId(reviewId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Review not found"));

        reviewRepository.delete(review);
    }

    @Transactional
    public void deleteReviewAsAdmin(Long reviewId) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Review not found"
                ));

        reviewRepository.delete(review);
    }
}
