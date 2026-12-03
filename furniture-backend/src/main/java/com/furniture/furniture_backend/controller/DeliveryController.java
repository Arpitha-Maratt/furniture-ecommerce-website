package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.DeliveryDTO;
import com.furniture.furniture_backend.entity.DeliveryStatus;
import com.furniture.furniture_backend.service.DeliveryService;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @GetMapping("/orders/{orderId}")
    public DeliveryDTO getDeliveryByOrderId(
            @PathVariable Long orderId,
            Authentication authentication) {

        return deliveryService.getDeliveryByOrderId(
                authentication.getName(),
                orderId
        );
    }

    @GetMapping("/track/{trackingNumber}")
    public DeliveryDTO trackDelivery(
            @PathVariable String trackingNumber) {

        return deliveryService.getDeliveryByTrackingNumber(trackingNumber);
    }

    @PutMapping("/{deliveryId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public DeliveryDTO updateDeliveryStatus(
            @PathVariable Long deliveryId,
            @RequestParam DeliveryStatus status) {

        return deliveryService.updateDeliveryStatus(deliveryId, status);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public java.util.List<DeliveryDTO> getAllDeliveries() {
        return deliveryService.getAllDeliveries();
    }
}