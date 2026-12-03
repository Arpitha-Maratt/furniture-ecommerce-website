
package com.furniture.furniture_backend.dto;

import com.furniture.furniture_backend.entity.OrderStatus;
import java.time.LocalDateTime;

public class OrderStatusHistoryDTO {

    private OrderStatus status;
    private LocalDateTime changedAt;
    private String message;

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public LocalDateTime getChangedAt() {
        return changedAt;
    }

    public void setChangedAt(LocalDateTime changedAt) {
        this.changedAt = changedAt;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
