package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.OrderStatusChangedEvent;
import com.furniture.furniture_backend.entity.OrderStatus;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class OrderStatusEmailListener {

    private final EmailService emailService;

    public OrderStatusEmailListener(EmailService emailService) {
        this.emailService = emailService;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleOrderStatusChanged(OrderStatusChangedEvent event) {

        try {
            emailService.sendOrderStatusUpdateEmail(
                    event.getOrder(),
                    event.getPreviousStatus(),
                    event.getNewStatus()
            );

            if (event.getNewStatus() == OrderStatus.CANCELLED) {
                emailService.sendAdminOrderCancellationEmail(
                        event.getOrder()
                );
            }

        } catch (Exception e) {
            System.err.println(
                    "Order status email failed: " + e.getMessage()
            );
        }
    }
}