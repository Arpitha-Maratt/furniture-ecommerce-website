
package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.ContactMessageDTO;
import com.furniture.furniture_backend.entity.ContactMessage;
import com.furniture.furniture_backend.service.ContactMessageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contact")
public class ContactMessageController {

    private final ContactMessageService contactMessageService;

    public ContactMessageController(
            ContactMessageService contactMessageService) {
        this.contactMessageService = contactMessageService;
    }

    // Public API: Submit customer enquiry
    @PostMapping
    public ResponseEntity<Map<String, String>> submitContactMessage(
            @Valid @RequestBody ContactMessageDTO dto) {

        contactMessageService.submitContactMessage(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(Map.of(
                        "message",
                        "Thank you for contacting Sri Durga Furniture! Your message has been submitted successfully."
                ));
    }

    // Admin API: Get all customer enquiries
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ContactMessage>> getAllContactMessages() {

        List<ContactMessage> messages =
                contactMessageService.getAllContactMessages();

        return ResponseEntity.ok(messages);
    }
}
