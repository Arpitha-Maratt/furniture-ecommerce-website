package com.furniture.furniture_backend;

import com.furniture.furniture_backend.entity.Order;

public class OrderPlacedEvent {

    private final Order order;

    public OrderPlacedEvent(Order order) {
        this.order = order;
    }

    public Order getOrder() {
        return order;
    }
}