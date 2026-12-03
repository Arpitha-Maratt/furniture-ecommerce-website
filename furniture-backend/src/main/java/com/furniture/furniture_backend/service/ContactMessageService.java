
package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.ContactMessageDTO;
import com.furniture.furniture_backend.entity.ContactMessage;
import com.furniture.furniture_backend.repository.ContactMessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ContactMessageService {

    private final ContactMessageRepository contactMessageRepository;
    private final EmailService emailService;

    public ContactMessageService(
            ContactMessageRepository contactMessageRepository,
            EmailService emailService) {

        this.contactMessageRepository = contactMessageRepository;
        this.emailService = emailService;
    }

    @Transactional
    public void submitContactMessage(ContactMessageDTO dto) {

        ContactMessage contactMessage = new ContactMessage();

        contactMessage.setName(dto.getName().trim());
        contactMessage.setEmail(dto.getEmail().trim());
        contactMessage.setSubject(dto.getSubject().trim());
        contactMessage.setMessage(dto.getMessage().trim());

        // Save customer enquiry in database
        contactMessageRepository.save(contactMessage);

        // Send email notification to store
        emailService.sendContactMessageEmail(
                contactMessage.getName(),
                contactMessage.getEmail(),
                contactMessage.getSubject(),
                contactMessage.getMessage()
        );
    }

    @Transactional(readOnly = true)
    public List<ContactMessage> getAllContactMessages() {
        return contactMessageRepository.findAllByOrderByCreatedAtDesc();
    }
}
