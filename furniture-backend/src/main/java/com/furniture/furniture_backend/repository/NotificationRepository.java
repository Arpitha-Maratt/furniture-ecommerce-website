package com.furniture.furniture_backend.repository;

import com.furniture.furniture_backend.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findAllByOrderByCreatedAtDesc();

    List<Notification> findByReadFalseOrderByCreatedAtDesc();

    boolean existsByProductIdAndResolvedFalse(Long productId);

    List<Notification> findByResolvedFalse();
}