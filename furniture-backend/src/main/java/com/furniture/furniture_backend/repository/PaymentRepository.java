package com.furniture.furniture_backend.repository;

import com.furniture.furniture_backend.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import com.furniture.furniture_backend.entity.PaymentStatus;
import java.math.BigDecimal;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrderId(Long orderId);

    List<Payment> findByOrder_User_IdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.paymentStatus = :status")
    BigDecimal calculateTotalRevenue(@Param("status") PaymentStatus status);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p " +
            "WHERE p.paymentStatus = :status " +
            "AND YEAR(p.paymentDate) = :year " +
            "AND MONTH(p.paymentDate) = :month")
    BigDecimal calculateMonthlyRevenue(
            @Param("status") PaymentStatus status,
            @Param("year") int year,
            @Param("month") int month
    );
}