package com.furniture.furniture_backend.dto;

import com.furniture.furniture_backend.entity.ReturnStatus;
import java.time.LocalDateTime;

public class ReturnRequestDTO {

    private Long id;
    private Long orderId;
    private Long orderItemId;
    private Long productId;
    private String productName;
    private Integer returnQuantity;
    private String reason;
    private ReturnStatus status;
    private String adminComment;
    private LocalDateTime requestedAt;
    private LocalDateTime updatedAt;

    public ReturnRequestDTO(
            Long id,
            Long orderId,
            Long orderItemId,
            Long productId,
            String productName,
            Integer returnQuantity,
            String reason,
            ReturnStatus status,
            String adminComment,
            LocalDateTime requestedAt,
            LocalDateTime updatedAt
    ) {
        this.id = id;
        this.orderId = orderId;
        this.orderItemId = orderItemId;
        this.productId = productId;
        this.productName = productName;
        this.returnQuantity = returnQuantity;
        this.reason = reason;
        this.status = status;
        this.adminComment = adminComment;
        this.requestedAt = requestedAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public Long getOrderId() { return orderId; }
    public Long getOrderItemId() { return orderItemId; }
    public Long getProductId() { return productId; }
    public String getProductName() { return productName; }
    public Integer getReturnQuantity() { return returnQuantity; }
    public String getReason() { return reason; }
    public ReturnStatus getStatus() { return status; }
    public String getAdminComment() { return adminComment; }
    public LocalDateTime getRequestedAt() { return requestedAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}