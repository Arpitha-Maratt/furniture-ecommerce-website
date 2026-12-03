
package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.repository.*;
import com.furniture.furniture_backend.entity.*;
import com.furniture.furniture_backend.dto.*;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import com.furniture.furniture_backend.OrderPlacedEvent;
import com.furniture.furniture_backend.OrderStatusChangedEvent;
import com.furniture.furniture_backend.mapper.AddressMapper;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final DeliveryRepository deliveryRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final CouponService couponService;
    private final OrderStatusHistoryRepository orderStatusHistoryRepository;
    private final RewardService rewardService;

    public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository,
            AddressRepository addressRepository,
            UserRepository userRepository,
            ProductRepository productRepository,
            DeliveryRepository deliveryRepository,
            ApplicationEventPublisher eventPublisher,
            CouponService couponService,
            OrderStatusHistoryRepository orderStatusHistoryRepository, RewardService rewardService) {

        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.deliveryRepository = deliveryRepository;
        this.eventPublisher = eventPublisher;
        this.couponService = couponService;
        this.orderStatusHistoryRepository = orderStatusHistoryRepository;
        this.rewardService = rewardService;
    }

    // Save order status history
    private void saveStatusHistory(
            Order order,
            OrderStatus status,
            String message) {

        OrderStatusHistory history = new OrderStatusHistory();

        history.setOrder(order);
        history.setStatus(status);
        history.setMessage(message);

        orderStatusHistoryRepository.save(history);
    }

    @Transactional
    public OrderDTO placeOrder(String email, PlaceOrderRequest request) {

        // 1. Find the user
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        // 2. Find the user's delivery address
        Address address = addressRepository.findByIdAndUserId(
                        request.getAddressId(), user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Address not found"));

        // 3. Find the user's cart
        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart not found"));

        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new IllegalArgumentException(
                    "Cannot place an order with an empty cart");
        }

        // 4. Create a new order
        Order order = new Order();

        order.setOrderNumber(
                "ORD-" + UUID.randomUUID().toString().replace("-", ""));

        order.setUser(user);
        order.setAddress(address);
        order.setStatus(OrderStatus.PENDING);

        BigDecimal totalAmount = BigDecimal.ZERO;

        // 5. Convert cart items into order items
        for (CartItem cartItem : cart.getItems()) {

            Product product = productRepository.findByIdForUpdate(
                    cartItem.getProduct().getId()
            ).orElseThrow(() ->
                    new ResourceNotFoundException("Product not found"));

            if (!product.isActive()) {
                throw new IllegalArgumentException(
                        product.getName() + " is currently unavailable");
            }

            if (product.getStock() < cartItem.getQuantity()) {
                throw new IllegalArgumentException(
                        "Insufficient stock for " + product.getName());
            }

            BigDecimal price = BigDecimal.valueOf(product.getPrice());

            BigDecimal subtotal = price.multiply(
                    BigDecimal.valueOf(cartItem.getQuantity()));

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(price);
            orderItem.setSubtotal(subtotal);

            order.getItems().add(orderItem);

            totalAmount = totalAmount.add(subtotal);

            // Reduce available stock
            product.setStock(
                    product.getStock() - cartItem.getQuantity());
        }

        // 6. Calculate coupon discount
        BigDecimal discountAmount = BigDecimal.ZERO;
        Coupon appliedCoupon = null;

        if (request.getCouponCode() != null
                && !request.getCouponCode().isBlank()) {

            appliedCoupon = couponService.getValidCoupon(
                    request.getCouponCode(),
                    totalAmount,
                    user
            );

            discountAmount = couponService.calculateDiscount(
                    appliedCoupon,
                    totalAmount
            );
        }

        order.setSubtotal(totalAmount);
        order.setCouponCode(request.getCouponCode());

        Integer pointsToRedeem = request.getRewardPointsToRedeem() == null
                ? 0
                : request.getRewardPointsToRedeem();

        if (pointsToRedeem < 0) {
            throw new IllegalArgumentException("Reward points cannot be negative");
        }

        int availablePoints = rewardService.getAvailablePoints(user.getId());

        if (pointsToRedeem > availablePoints) {
            throw new IllegalArgumentException(
                    "Insufficient reward points. Available points: " + availablePoints
            );
        }

        BigDecimal amountAfterCoupon = totalAmount.subtract(discountAmount);
        BigDecimal rewardDiscount = BigDecimal.valueOf(pointsToRedeem);

        if (rewardDiscount.compareTo(amountAfterCoupon) > 0) {
            throw new IllegalArgumentException(
                    "Reward discount cannot exceed the remaining order amount"
            );
        }

        order.setDiscountAmount(discountAmount.add(rewardDiscount));
        order.setTotalAmount(amountAfterCoupon.subtract(rewardDiscount));
        cart.getItems().clear();
        cartRepository.save(cart);

        // 7. Save the order
        Order savedOrder = orderRepository.save(order);

        rewardService.redeemPoints(
                user.getId(),
                pointsToRedeem,
                savedOrder.getId()
        );

        // Save initial order status history
        saveStatusHistory(
                savedOrder,
                OrderStatus.PENDING,
                "Your order has been placed successfully."
        );

        if (appliedCoupon != null) {
            couponService.recordCouponUsage(
                    appliedCoupon, user, savedOrder);
        }

        // 8. Automatically create delivery
        Delivery delivery = new Delivery();

        delivery.setOrder(savedOrder);

        delivery.setTrackingNumber(
                "TRK-" + UUID.randomUUID()
                        .toString().replace("-", "")
                        .substring(0, 12).toUpperCase()
        );

        delivery.setDeliveryStatus(DeliveryStatus.PENDING);
        delivery.setExpectedDeliveryDate(LocalDate.now().plusDays(7));

        deliveryRepository.save(delivery);

        // Publish order placed event
        eventPublisher.publishEvent(
                new OrderPlacedEvent(savedOrder)
        );

        // 9. Clear the cart after successful order creation
        cart.getItems().clear();
        cartRepository.save(cart);

        // 10. Convert order entity into DTO
        return mapToOrderDTO(savedOrder);
    }

    // Convert Order entity into OrderDTO
    private OrderDTO mapToOrderDTO(Order order) {

        OrderDTO dto = new OrderDTO();

        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setStatus(order.getStatus());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setSubtotal(order.getSubtotal());
        dto.setDiscountAmount(order.getDiscountAmount());
        dto.setCouponCode(order.getCouponCode());
        dto.setUpdatedAt(order.getUpdatedAt());

        // Map order status history
        List<OrderStatusHistoryDTO> historyDTOs =
                orderStatusHistoryRepository
                        .findByOrderIdOrderByChangedAtAsc(order.getId())
                        .stream()
                        .map(history -> {

                            OrderStatusHistoryDTO historyDTO =
                                    new OrderStatusHistoryDTO();

                            historyDTO.setStatus(history.getStatus());
                            historyDTO.setChangedAt(history.getChangedAt());
                            historyDTO.setMessage(history.getMessage());

                            return historyDTO;
                        })
                        .toList();

        dto.setStatusHistory(historyDTOs);

        dto.setDeliveryAddress(
                AddressMapper.toDTO(order.getAddress()));

        // Map order items
        List<OrderItemDTO> itemDTOs = order.getItems().stream()
                .map(item -> {

                    OrderItemDTO itemDTO = new OrderItemDTO();

                    itemDTO.setId(item.getId());
                    itemDTO.setProductId(item.getProduct().getId());
                    itemDTO.setProductName(item.getProductName());
                    itemDTO.setQuantity(item.getQuantity());
                    itemDTO.setPrice(item.getPrice());
                    itemDTO.setSubtotal(item.getSubtotal());

                    return itemDTO;
                })
                .toList();

        dto.setItems(itemDTOs);

        return dto;
    }

    @Transactional(readOnly = true)
    public List<OrderDTO> getMyOrders(String email) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        List<Order> orders = orderRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId());

        return orders.stream()
                .map(this::mapToOrderDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDTO getOrderById(String email, Long orderId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Order order = orderRepository
                .findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        return mapToOrderDTO(order);
    }

    @Transactional
    public OrderDTO cancelOrder(String email, Long orderId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Order order = orderRepository
                .findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        if (order.getStatus() != OrderStatus.PENDING &&
                order.getStatus() != OrderStatus.CONFIRMED) {

            throw new IllegalArgumentException(
                    "This order cannot be cancelled");
        }

        // Restore product stock
        for (OrderItem item : order.getItems()) {

            Product product = item.getProduct();

            product.setStock(
                    product.getStock() + item.getQuantity());

            productRepository.save(product);
        }

        // Update order status
        OrderStatus previousStatus = order.getStatus();

        order.setStatus(OrderStatus.CANCELLED);

        Order cancelledOrder = orderRepository.save(order);
        // Refund redeemed reward points when order is cancelled
        rewardService.refundRedeemedPoints(cancelledOrder.getId());


        // Save cancellation history
        saveStatusHistory(
                cancelledOrder,
                OrderStatus.CANCELLED,
                "Your order has been cancelled."
        );

        // Publish cancellation event
        eventPublisher.publishEvent(
                new OrderStatusChangedEvent(
                        cancelledOrder,
                        previousStatus,
                        OrderStatus.CANCELLED
                )
        );

        return mapToOrderDTO(cancelledOrder);
    }

    @Transactional(readOnly = true)
    public List<OrderDTO> getAllOrders() {

        List<Order> orders = orderRepository.findAll();

        return orders.stream()
                .map(this::mapToOrderDTO)
                .toList();
    }

    @Transactional
    public OrderDTO updateOrderStatus(
            Long orderId,
            UpdateOrderStatusRequest request) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        OrderStatus newStatus = request.getStatus();

        if (order.getStatus() == OrderStatus.CANCELLED ||
                order.getStatus() == OrderStatus.DELIVERED) {

            throw new IllegalArgumentException(
                    "Cannot update a cancelled or delivered order");
        }

        if (newStatus == OrderStatus.CANCELLED) {
            throw new IllegalArgumentException(
                    "Use the customer cancellation or dedicated admin cancellation flow");
        }

        OrderStatus previousStatus = order.getStatus();

        if (previousStatus == newStatus) {
            return mapToOrderDTO(order);
        }

        order.setStatus(newStatus);

        Order updatedOrder = orderRepository.save(order);

        // Award reward points when the order is delivered
        if (newStatus == OrderStatus.DELIVERED) {
            rewardService.awardPoints(updatedOrder.getId());
        }

        // Prepare customer-facing status message
        String message = switch (newStatus) {
            case CONFIRMED ->
                    "Your order has been confirmed.";

            case PROCESSING ->
                    "Your order is being prepared.";

            case SHIPPED ->
                    "Your order is on its way.";

            case DELIVERED ->
                    "Your order has been delivered.";

            default ->
                    "Your order status has been updated.";
        };

        // Save new status history
        saveStatusHistory(
                updatedOrder,
                newStatus,
                message
        );

        // Publish status changed event
        eventPublisher.publishEvent(
                new OrderStatusChangedEvent(
                        updatedOrder,
                        previousStatus,
                        newStatus
                )
        );

        return mapToOrderDTO(updatedOrder);
    }
}
