package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.DeliveryDTO;
import com.furniture.furniture_backend.dto.DeliveryRequest;
import com.furniture.furniture_backend.entity.*;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import com.furniture.furniture_backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;


    public DeliveryService(
            DeliveryRepository deliveryRepository,
            OrderRepository orderRepository,
            UserRepository userRepository) {

        this.deliveryRepository = deliveryRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }
    @Transactional
    public DeliveryDTO createDelivery(DeliveryRequest request) {

        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (deliveryRepository.findByOrderId(order.getId()).isPresent()) {
            throw new IllegalStateException("Delivery already exists for this order");
        }

        Delivery delivery = new Delivery();
        delivery.setOrder(order);
        delivery.setTrackingNumber(
                "TRK-" + java.util.UUID.randomUUID()
                        .toString().replace("-", "")
                        .substring(0, 12).toUpperCase()
        );
        delivery.setDeliveryStatus(DeliveryStatus.PENDING);
        delivery.setExpectedDeliveryDate(request.getExpectedDeliveryDate());

        Delivery savedDelivery = deliveryRepository.save(delivery);

        return mapToDeliveryDTO(savedDelivery);
    }

    private DeliveryDTO mapToDeliveryDTO(Delivery delivery) {

        DeliveryDTO dto = new DeliveryDTO();

        dto.setId(delivery.getId());
        dto.setOrderId(delivery.getOrder().getId());
        dto.setOrderNumber(delivery.getOrder().getOrderNumber());
        dto.setTrackingNumber(delivery.getTrackingNumber());
        dto.setDeliveryStatus(delivery.getDeliveryStatus());
        dto.setExpectedDeliveryDate(delivery.getExpectedDeliveryDate());
        dto.setDeliveredDate(delivery.getDeliveredDate());
        dto.setCreatedAt(delivery.getCreatedAt());
        dto.setUpdatedAt(delivery.getUpdatedAt());

        return dto;
    }

    @Transactional(readOnly = true)
    public DeliveryDTO getDeliveryByOrderId(String email, Long orderId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        Delivery delivery = deliveryRepository.findByOrderId(order.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found"));

        return mapToDeliveryDTO(delivery);
    }

    @Transactional(readOnly = true)
    public DeliveryDTO getDeliveryByTrackingNumber(String trackingNumber) {

        Delivery delivery = deliveryRepository.findByTrackingNumber(trackingNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found"));

        return mapToDeliveryDTO(delivery);
    }

    @Transactional
    public DeliveryDTO updateDeliveryStatus(Long deliveryId, DeliveryStatus status) {

        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found"));

        delivery.setDeliveryStatus(status);

        if (status == DeliveryStatus.DELIVERED) {
            delivery.setDeliveredDate(java.time.LocalDate.now());
        }

        Delivery updatedDelivery = deliveryRepository.save(delivery);

        return mapToDeliveryDTO(updatedDelivery);
    }

    @Transactional(readOnly = true)
    public java.util.List<DeliveryDTO> getAllDeliveries() {

        return deliveryRepository.findAll()
                .stream()
                .map(this::mapToDeliveryDTO)
                .toList();
    }

}