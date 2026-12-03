package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.LowStockProductDTO;
import com.furniture.furniture_backend.dto.NotificationDTO;
import com.furniture.furniture_backend.entity.Notification;
import com.furniture.furniture_backend.repository.NotificationRepository;
import com.furniture.furniture_backend.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private static final Logger logger =
            LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final ProductRepository productRepository;
    private final EmailService emailService;

    public NotificationService(
            NotificationRepository notificationRepository,
            ProductRepository productRepository,
            EmailService emailService) {

        this.notificationRepository = notificationRepository;
        this.productRepository = productRepository;
        this.emailService = emailService;
    }

    // Generate notifications for low-stock products
    @Transactional
    public void generateLowStockNotifications() {

        List<LowStockProductDTO> lowStockProducts =
                productRepository.findLowStockProducts(5);

        Set<Long> lowStockProductIds = lowStockProducts.stream()
                .map(LowStockProductDTO::getProductId)
                .collect(Collectors.toSet());

        // Resolve notifications when product stock is restored
        List<Notification> unresolvedNotifications =
                notificationRepository.findByResolvedFalse();

        for (Notification notification : unresolvedNotifications) {

            if (!lowStockProductIds.contains(notification.getProductId())) {
                notification.setResolved(true);
                notificationRepository.save(notification);
            }
        }

        // Create notifications for newly low-stock products
        for (LowStockProductDTO product : lowStockProducts) {

            boolean notificationExists =
                    notificationRepository.existsByProductIdAndResolvedFalse(
                            product.getProductId());

            if (!notificationExists) {

                Notification notification = new Notification();

                notification.setTitle("Low Stock Alert");

                notification.setMessage(
                        product.getProductName() +
                                " has only " + product.getStock() +
                                " items remaining.");

                notification.setProductId(product.getProductId());
                notification.setProductName(product.getProductName());

                notificationRepository.save(notification);

                // Send email for newly created notification
                try {
                    emailService.sendLowStockEmail(
                            product.getProductName(),
                            product.getStock());

                } catch (MailException e) {
                    logger.error("Failed to send low-stock email for product: {}",
                            product.getProductName(), e);
                }
            }
        }
    }

    // Get all notifications
    public List<NotificationDTO> getAllNotifications() {

        generateLowStockNotifications();

        return notificationRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(notification -> new NotificationDTO(
                        notification.getId(),
                        notification.getTitle(),
                        notification.getMessage(),
                        notification.getProductId(),
                        notification.getProductName(),
                        notification.isRead(),
                        notification.isResolved(),
                        notification.getCreatedAt()))
                .toList();
    }

    // Mark notification as read
    public void markAsRead(Long notificationId) {

        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() ->
                        new RuntimeException("Notification not found"));

        notification.setRead(true);

        notificationRepository.save(notification);
    }
}