package com.furniture.furniture_backend.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class DeliveryRequest {

    @NotNull(message = "Order ID is required")
    private Long orderId;

    private LocalDate expectedDeliveryDate;

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public LocalDate getExpectedDeliveryDate() {
        return expectedDeliveryDate;
    }

    public void setExpectedDeliveryDate(LocalDate expectedDeliveryDate) {
        this.expectedDeliveryDate = expectedDeliveryDate;
    }
}