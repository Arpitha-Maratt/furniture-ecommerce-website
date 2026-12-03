package com.furniture.furniture_backend.repository;

import com.furniture.furniture_backend.entity.ReturnRequest;
import com.furniture.furniture_backend.entity.ReturnStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReturnRequestRepository
        extends JpaRepository<ReturnRequest, Long> {

    List<ReturnRequest> findByUserIdOrderByRequestedAtDesc(Long userId);

    List<ReturnRequest> findAllByOrderByRequestedAtDesc();

    Optional<ReturnRequest> findByIdAndUserId(Long id, Long userId);

    boolean existsByOrderIdAndUserIdAndStatusNot(
            Long orderId,
            Long userId,
            ReturnStatus status
    );
    @Query("SELECT COALESCE(SUM(r.returnQuantity), 0) " +
            "FROM ReturnRequest r " +
            "WHERE r.orderItem.id = :orderItemId " +
            "AND r.status <> :status")
    long getTotalReturnedQuantity(
            @Param("orderItemId") Long orderItemId,
            @Param("status") ReturnStatus status
    );
}