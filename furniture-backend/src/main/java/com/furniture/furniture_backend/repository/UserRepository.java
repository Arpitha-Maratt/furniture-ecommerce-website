package com.furniture.furniture_backend.repository;


import com.furniture.furniture_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import com.furniture.furniture_backend.repository.UserRepository;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    long count();
}