package com.furniture.furniture_backend;

import com.furniture.furniture_backend.entity.Order;
import com.furniture.furniture_backend.entity.OrderStatus;

public class OrderStatusChangedEvent {

    private final Order order;
    private final OrderStatus previousStatus;
    private final OrderStatus newStatus;

    public OrderStatusChangedEvent(
            Order order,
            OrderStatus previousStatus,
            OrderStatus newStatus) {

        this.order = order;
        this.previousStatus = previousStatus;
        this.newStatus = newStatus;
    }

    public Order getOrder() {
        return order;
    }

    public OrderStatus getPreviousStatus() {
        return previousStatus;
    }

    public OrderStatus getNewStatus() {
        return newStatus;
    }
}