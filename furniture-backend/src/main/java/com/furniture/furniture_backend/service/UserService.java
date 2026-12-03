package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.UpdateProfileRequest;
import com.furniture.furniture_backend.dto.UserDTO;
import com.furniture.furniture_backend.entity.User;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import com.furniture.furniture_backend.mapper.UserMapper;
import com.furniture.furniture_backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import com.furniture.furniture_backend.dto.UpdateUserRoleRequest;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<UserDTO> getAllUsers() {

        List<User> users = userRepository.findAll();

        return users.stream()
                .map(UserMapper::toDTO)
                .toList();
    }
    public UserDTO getUserProfile(String email) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return UserMapper.toDTO(user);
    }

    public UserDTO updateUserProfile(String email, UpdateProfileRequest request) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhoneNumber(request.getPhoneNumber());

        User updatedUser = userRepository.save(user);

        return UserMapper.toDTO(updatedUser);
    }

    public UserDTO getUserById(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + userId));

        return UserMapper.toDTO(user);
    }

    public UserDTO updateUserStatus(Long userId, boolean active) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + userId));

        user.setActive(active);

        User updatedUser = userRepository.save(user);

        return UserMapper.toDTO(updatedUser);
    }

    public UserDTO updateUserRole(Long userId, UpdateUserRoleRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + userId));

        user.setRole(request.getRole());

        User updatedUser = userRepository.save(user);

        return UserMapper.toDTO(updatedUser);
    }
}