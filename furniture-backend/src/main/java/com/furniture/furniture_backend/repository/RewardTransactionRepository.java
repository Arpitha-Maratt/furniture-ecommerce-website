
package com.furniture.furniture_backend.repository;

import com.furniture.furniture_backend.entity.RewardTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RewardTransactionRepository extends JpaRepository<RewardTransaction, Long> {

    List<RewardTransaction> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<RewardTransaction> findByUserIdAndTransactionType(
            Long userId, String transactionType);

    boolean existsByOrderIdAndTransactionType(
            Long orderId, String transactionType);
}
