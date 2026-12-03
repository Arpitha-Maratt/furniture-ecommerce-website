
package com.furniture.furniture_backend.repository;

import com.furniture.furniture_backend.dto.TopSellingProductDTO;
import com.furniture.furniture_backend.entity.Order;
import com.furniture.furniture_backend.entity.OrderStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.furniture.furniture_backend.dto.CategorySalesDTO;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Order> findByIdAndUserId(Long id, Long userId);

    Optional<Order> findByOrderNumber(String orderNumber);

    long countByStatus(OrderStatus status);

    long countByStatusIn(List<OrderStatus> statuses);

    List<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.status <> :cancelledStatus")
    BigDecimal calculateTotalRevenue(
            @Param("cancelledStatus") OrderStatus cancelledStatus);

    @Query("SELECT new com.furniture.furniture_backend.dto.TopSellingProductDTO(" +
            "p.id, p.name, SUM(oi.quantity), SUM(oi.price * oi.quantity)) " +
            "FROM OrderItem oi " +
            "JOIN oi.order o " +
            "JOIN oi.product p " +
            "WHERE o.status <> :cancelledStatus " +
            "GROUP BY p.id, p.name " +
            "ORDER BY SUM(oi.quantity) DESC")

    List<TopSellingProductDTO> findTopSellingProducts(
            @Param("cancelledStatus") OrderStatus cancelledStatus,
            Pageable pageable
    );

    @Query("SELECT new com.furniture.furniture_backend.dto.CategorySalesDTO(" +
            "p.category, SUM(oi.quantity), SUM(oi.price * oi.quantity)) " +
            "FROM OrderItem oi " +
            "JOIN oi.order o " +
            "JOIN oi.product p " +
            "WHERE o.status <> :cancelledStatus " +
            "GROUP BY p.category " +
            "ORDER BY SUM(oi.quantity) DESC")
    List<CategorySalesDTO> findCategorySales(
            @Param("cancelledStatus") OrderStatus cancelledStatus
    );

    boolean existsByUserIdAndItemsProductIdAndStatus(
            Long userId,
            Long productId,
            OrderStatus status
    );

    long countByUserIdAndStatus(Long userId, OrderStatus status);
}
