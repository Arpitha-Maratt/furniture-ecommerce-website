package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.PaymentDTO;
import com.furniture.furniture_backend.dto.PaymentRequest;
import com.furniture.furniture_backend.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    public ResponseEntity<PaymentDTO> createPayment(
            @Valid @RequestBody PaymentRequest request,
            Authentication authentication) {

        PaymentDTO payment = paymentService.createPayment(
                authentication.getName(),
                request
        );

        return new ResponseEntity<>(payment, HttpStatus.CREATED);
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<PaymentDTO> getPaymentByOrderId(
            @PathVariable Long orderId,
            Authentication authentication) {

        PaymentDTO payment = paymentService.getPaymentByOrderId(
                authentication.getName(),
                orderId
        );

        return ResponseEntity.ok(payment);
    }
    @GetMapping
    public ResponseEntity<List<PaymentDTO>> getMyPayments(
            Authentication authentication) {

        List<PaymentDTO> payments =
                paymentService.getMyPayments(authentication.getName());

        return ResponseEntity.ok(payments);
    }
}