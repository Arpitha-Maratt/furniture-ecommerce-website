package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.CreateReturnRequestDTO;
import com.furniture.furniture_backend.dto.ReturnRequestDTO;
import com.furniture.furniture_backend.service.ReturnRequestService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/returns")
public class ReturnRequestController {

    private final ReturnRequestService returnRequestService;

    public ReturnRequestController(
            ReturnRequestService returnRequestService
    ) {
        this.returnRequestService = returnRequestService;
    }

    @PostMapping
    public ResponseEntity<ReturnRequestDTO> createReturnRequest(
            @Valid @RequestBody CreateReturnRequestDTO request,
            Authentication authentication
    ) {
        ReturnRequestDTO response =
                returnRequestService.createReturnRequest(
                        request,
                        authentication.getName()
                );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my")
    public ResponseEntity<List<ReturnRequestDTO>> getMyReturnRequests(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                returnRequestService.getMyReturnRequests(
                        authentication.getName()
                )
        );
    }
}