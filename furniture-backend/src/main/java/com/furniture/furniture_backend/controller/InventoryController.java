
package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.StockAdjustmentRequest;
import com.furniture.furniture_backend.dto.InventoryTransactionDTO;
import com.furniture.furniture_backend.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/inventory")
@PreAuthorize("hasRole('ADMIN')")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @PostMapping("/{productId}/add")
    public InventoryTransactionDTO addStock(
            @PathVariable Long productId,
            @Valid @RequestBody StockAdjustmentRequest request) {

        return inventoryService.addStock(productId, request);
    }

    @PostMapping("/{productId}/reduce")
    public InventoryTransactionDTO reduceStock(
            @PathVariable Long productId,
            @Valid @RequestBody StockAdjustmentRequest request) {

        return inventoryService.reduceStock(productId, request);
    }
    @GetMapping("/transactions")
    public java.util.List<InventoryTransactionDTO> getAllTransactions() {
        return inventoryService.getAllTransactions();
    }

    @GetMapping("/{productId}/transactions")
    public java.util.List<InventoryTransactionDTO> getProductTransactions(
            @PathVariable Long productId) {

        return inventoryService.getProductTransactions(productId);
    }
}
