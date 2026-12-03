package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.OrderDTO;
import com.furniture.furniture_backend.dto.PlaceOrderRequest;
import com.furniture.furniture_backend.service.OrderService;
import com.furniture.furniture_backend.dto.UpdateOrderStatusRequest;
import org.springframework.security.access.prepost.PreAuthorize;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderDTO> placeOrder(
            Authentication authentication,
            @Valid @RequestBody PlaceOrderRequest request) {

        OrderDTO order = orderService.placeOrder(
                authentication.getName(), request);

        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    @GetMapping
    public ResponseEntity<List<OrderDTO>> getMyOrders(
            Authentication authentication) {

        List<OrderDTO> orders =
                orderService.getMyOrders(authentication.getName());

        return ResponseEntity.ok(orders);
    }
    @GetMapping("/{orderId}")
    public ResponseEntity<OrderDTO> getOrderById(
            Authentication authentication,
            @PathVariable Long orderId) {

        OrderDTO order = orderService.getOrderById(
                authentication.getName(), orderId);

        return ResponseEntity.ok(order);
    }

    @PatchMapping("/{orderId}/cancel")
    public ResponseEntity<OrderDTO> cancelOrder(
            Authentication authentication,
            @PathVariable Long orderId) {

        OrderDTO order = orderService.cancelOrder(
                authentication.getName(), orderId);

        return ResponseEntity.ok(order);
    }

    @PatchMapping("/{orderId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderDTO> updateOrderStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request) {

        OrderDTO order = orderService.updateOrderStatus(orderId, request);

        return ResponseEntity.ok(order);
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<OrderDTO>> getAllOrders() {

        List<OrderDTO> orders = orderService.getAllOrders();

        return ResponseEntity.ok(orders);
    }
}