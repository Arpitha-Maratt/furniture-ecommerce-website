
package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.entity.Order;
import com.furniture.furniture_backend.entity.OrderStatus;
import com.furniture.furniture_backend.entity.RewardTransaction;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import com.furniture.furniture_backend.repository.OrderRepository;
import com.furniture.furniture_backend.repository.RewardTransactionRepository;
import com.furniture.furniture_backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class RewardService {

    private static final BigDecimal AMOUNT_PER_POINT =
            new BigDecimal("100");

    private final RewardTransactionRepository rewardRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public RewardService(
            RewardTransactionRepository rewardRepository,
            OrderRepository orderRepository,
            UserRepository userRepository) {

        this.rewardRepository = rewardRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void awardPoints(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new IllegalStateException(
                    "Rewards can only be credited for delivered orders");
        }

        if (rewardRepository.existsByOrderIdAndTransactionType(
                orderId, "EARNED")) {
            return;
        }

        int points = order.getTotalAmount()
                .divide(AMOUNT_PER_POINT, 0, RoundingMode.DOWN)
                .intValue();

        if (points <= 0) {
            return;
        }

        RewardTransaction transaction = new RewardTransaction();
        transaction.setUserId(order.getUser().getId());
        transaction.setOrderId(order.getId());
        transaction.setPoints(points);
        transaction.setTransactionType("EARNED");
        transaction.setDescription(
                "Reward points earned for order " + order.getOrderNumber());

        rewardRepository.save(transaction);
    }

    @Transactional
    public void redeemPoints(Long userId, Integer points, Long orderId) {

        if (points == null || points <= 0) {
            return;
        }

        int availablePoints = getAvailablePoints(userId);

        if (points > availablePoints) {
            throw new IllegalArgumentException(
                    "Insufficient reward points. Available points: "
                            + availablePoints
            );
        }

        RewardTransaction transaction = new RewardTransaction();

        transaction.setUserId(userId);
        transaction.setOrderId(orderId);
        transaction.setPoints(points);
        transaction.setTransactionType("REDEEMED");
        transaction.setDescription(
                points + " reward points redeemed for order #" + orderId
        );

        rewardRepository.save(transaction);
    }

    @Transactional
    public void refundRedeemedPoints(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        if (order.getStatus() != OrderStatus.CANCELLED) {
            throw new IllegalStateException(
                    "Reward points can only be refunded for cancelled orders");
        }

        // Check whether points were redeemed for this order
        List<RewardTransaction> redeemedTransactions =
                rewardRepository.findByUserIdAndTransactionType(
                        order.getUser().getId(), "REDEEMED");

        int pointsToRefund = redeemedTransactions.stream()
                .filter(transaction ->
                        orderId.equals(transaction.getOrderId()))
                .mapToInt(RewardTransaction::getPoints)
                .sum();

        if (pointsToRefund <= 0) {
            return;
        }

        // Prevent duplicate refunds
        if (rewardRepository.existsByOrderIdAndTransactionType(
                orderId, "REFUNDED")) {
            return;
        }

        RewardTransaction refund = new RewardTransaction();

        refund.setUserId(order.getUser().getId());
        refund.setOrderId(orderId);
        refund.setPoints(pointsToRefund);
        refund.setTransactionType("REFUNDED");
        refund.setDescription(
                pointsToRefund + " reward points refunded for cancelled order #" + orderId
        );

        rewardRepository.save(refund);
    }

    public int getAvailablePoints(Long userId) {

        return rewardRepository
                .findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .mapToInt(transaction -> {

                    return switch (transaction.getTransactionType()) {
                        case "EARNED", "REFUNDED" ->
                                transaction.getPoints();

                        case "REDEEMED" ->
                                -transaction.getPoints();

                        default -> 0;
                    };
                })
                .sum();
    }

    public List<RewardTransaction> getRewardHistory(Long userId) {

        return rewardRepository
                .findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Long getUserIdByEmail(String email) {

        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"))
                .getId();
    }
}
