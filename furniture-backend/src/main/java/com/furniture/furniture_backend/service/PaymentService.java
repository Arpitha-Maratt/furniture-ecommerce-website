
package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.PaymentDTO;
import com.furniture.furniture_backend.dto.PaymentRequest;
import com.furniture.furniture_backend.entity.*;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import com.furniture.furniture_backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public PaymentService(
            PaymentRepository paymentRepository,
            OrderRepository orderRepository,
            UserRepository userRepository) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public PaymentDTO createPayment(String email, PaymentRequest request) {

        Order order = orderRepository
                .findByIdAndUserId(
                        request.getOrderId(),
                        getUserId(email)
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new IllegalStateException(
                    "Cannot make payment for a cancelled order");
        }

        if (paymentRepository.findByOrderId(order.getId()).isPresent()) {
            throw new IllegalStateException(
                    "Payment already exists for this order");
        }

        Payment payment = new Payment();

        payment.setOrder(order);
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setPaymentStatus(PaymentStatus.PENDING);
        payment.setAmount(order.getTotalAmount());

        Payment savedPayment = paymentRepository.save(payment);

        return mapToPaymentDTO(savedPayment);
    }

    private Long getUserId(String email) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return user.getId();
    }

    private PaymentDTO mapToPaymentDTO(Payment payment) {

        PaymentDTO dto = new PaymentDTO();

        dto.setId(payment.getId());
        dto.setOrderId(payment.getOrder().getId());
        dto.setOrderNumber(payment.getOrder().getOrderNumber());
        dto.setPaymentMethod(payment.getPaymentMethod());
        dto.setPaymentStatus(payment.getPaymentStatus());
        dto.setAmount(payment.getAmount());
        dto.setTransactionId(payment.getTransactionId());
        dto.setPaymentDate(payment.getPaymentDate());
        dto.setCreatedAt(payment.getCreatedAt());
        dto.setRefundAmount(payment.getRefundAmount());
        dto.setRefundDate(payment.getRefundDate());

        return dto;
    }

    @Transactional(readOnly = true)
    public PaymentDTO getPaymentByOrderId(String email, Long orderId) {

        Order order = orderRepository
                .findByIdAndUserId(orderId, getUserId(email))
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        Payment payment = paymentRepository.findByOrderId(order.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Payment not found"));

        return mapToPaymentDTO(payment);
    }

    @Transactional(readOnly = true)
    public List<PaymentDTO> getMyPayments(String email) {

        Long userId = getUserId(email);

        List<Payment> payments =
                paymentRepository.findByOrder_User_IdOrderByCreatedAtDesc(userId);

        return payments.stream()
                .map(this::mapToPaymentDTO)
                .toList();
    }
}
