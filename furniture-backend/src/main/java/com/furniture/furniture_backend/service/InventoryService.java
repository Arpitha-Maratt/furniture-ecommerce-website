
package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.StockAdjustmentRequest;
import com.furniture.furniture_backend.dto.InventoryTransactionDTO;
import com.furniture.furniture_backend.entity.InventoryTransaction;
import com.furniture.furniture_backend.entity.Product;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import com.furniture.furniture_backend.repository.InventoryTransactionRepository;
import com.furniture.furniture_backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InventoryService {

    private final ProductRepository productRepository;
    private final InventoryTransactionRepository transactionRepository;

    public InventoryService(
            ProductRepository productRepository,
            InventoryTransactionRepository transactionRepository) {
        this.productRepository = productRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public InventoryTransactionDTO addStock(
            Long productId,
            StockAdjustmentRequest request) {

        Product product = getProduct(productId);

        int previousStock = product.getStock();
        int newStock = Math.addExact(previousStock, request.getQuantity());

        product.setStock(newStock);
        productRepository.save(product);

        return toDTO(saveTransaction(
                product,
                "STOCK_ADDED",
                request.getQuantity(),
                previousStock,
                newStock,
                request.getReason()
        ));
    }

    @Transactional
    public InventoryTransactionDTO reduceStock(
            Long productId,
            StockAdjustmentRequest request) {

        Product product = getProduct(productId);

        int previousStock = product.getStock();

        if (request.getQuantity() > previousStock) {
            throw new IllegalArgumentException(
                    "Insufficient stock. Available stock: " + previousStock);
        }

        int newStock = previousStock - request.getQuantity();

        product.setStock(newStock);
        productRepository.save(product);

        return toDTO(saveTransaction(
                product,
                "STOCK_REDUCED",
                request.getQuantity(),
                previousStock,
                newStock,
                request.getReason()
        ));
    }

    private Product getProduct(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found with id: " + productId));
    }

    private InventoryTransaction saveTransaction(
            Product product,
            String type,
            int quantity,
            int previousStock,
            int newStock,
            String reason) {

        InventoryTransaction transaction = new InventoryTransaction();

        transaction.setProduct(product);
        transaction.setTransactionType(type);
        transaction.setQuantity(quantity);
        transaction.setPreviousStock(previousStock);
        transaction.setNewStock(newStock);
        transaction.setReason(reason);

        return transactionRepository.save(transaction);
    }

    private InventoryTransactionDTO toDTO(
            InventoryTransaction transaction) {

        InventoryTransactionDTO dto = new InventoryTransactionDTO();

        dto.setId(transaction.getId());
        dto.setProductId(transaction.getProduct().getId());
        dto.setProductName(transaction.getProduct().getName());
        dto.setTransactionType(transaction.getTransactionType());
        dto.setQuantity(transaction.getQuantity());
        dto.setPreviousStock(transaction.getPreviousStock());
        dto.setNewStock(transaction.getNewStock());
        dto.setReason(transaction.getReason());
        dto.setCreatedAt(transaction.getCreatedAt());

        return dto;
    }

    public java.util.List<InventoryTransactionDTO> getAllTransactions() {
        return transactionRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDTO)
                .toList();
    }

    public java.util.List<InventoryTransactionDTO> getProductTransactions(
            Long productId) {

        getProduct(productId);

        return transactionRepository
                .findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::toDTO)
                .toList();
    }
}
