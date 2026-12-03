package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.AdminReturnDecisionDTO;
import com.furniture.furniture_backend.dto.ReturnRequestDTO;
import com.furniture.furniture_backend.service.ReturnRequestService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/returns")
@PreAuthorize("hasRole('ADMIN')")
public class AdminReturnController {

    private final ReturnRequestService returnRequestService;

    public AdminReturnController(
            ReturnRequestService returnRequestService
    ) {
        this.returnRequestService = returnRequestService;
    }

    @GetMapping
    public ResponseEntity<List<ReturnRequestDTO>> getAllReturnRequests() {
        return ResponseEntity.ok(
                returnRequestService.getAllReturnRequests()
        );
    }

    @PutMapping("/{returnId}/status")
    public ResponseEntity<ReturnRequestDTO> updateReturnStatus(
            @PathVariable Long returnId,
            @Valid @RequestBody AdminReturnDecisionDTO request
    ) {
        return ResponseEntity.ok(
                returnRequestService.updateReturnStatus(returnId, request)
        );
    }
}