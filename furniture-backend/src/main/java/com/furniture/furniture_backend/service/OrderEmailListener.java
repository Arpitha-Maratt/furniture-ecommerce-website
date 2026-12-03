package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.OrderPlacedEvent;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class OrderEmailListener {

    private final EmailService emailService;

    public OrderEmailListener(EmailService emailService) {
        this.emailService = emailService;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleOrderPlaced(OrderPlacedEvent event) {

        try {
            emailService.sendOrderConfirmationEmail(
                    event.getOrder()
            );
        } catch (Exception e) {
            System.err.println(
                    "Order confirmation email failed: " + e.getMessage()
            );
        }
    }
}