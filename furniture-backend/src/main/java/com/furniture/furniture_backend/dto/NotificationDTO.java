package com.furniture.furniture_backend.dto;

import java.time.LocalDateTime;

public class NotificationDTO {

    private Long id;
    private String title;
    private String message;
    private Long productId;
    private String productName;
    private boolean read;
    private boolean resolved;
    private LocalDateTime createdAt;

    public NotificationDTO() {
    }

    public NotificationDTO(Long id, String title, String message,
                           Long productId, String productName,
                           boolean read, boolean resolved,
                           LocalDateTime createdAt) {
        this.id = id;
        this.title = title;
        this.message = message;
        this.productId = productId;
        this.productName = productName;
        this.read = read;
        this.resolved = resolved;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getMessage() {
        return message;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public boolean isRead() {
        return read;
    }

    public boolean isResolved() {
        return resolved;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}