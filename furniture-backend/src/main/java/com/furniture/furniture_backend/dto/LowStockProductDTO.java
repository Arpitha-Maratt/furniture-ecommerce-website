package com.furniture.furniture_backend.dto;

public class LowStockProductDTO {

    private Long productId;
    private String productName;
    private int stock;

    public LowStockProductDTO() {
    }

    public LowStockProductDTO(
            Long productId,
            String productName,
            int stock) {
        this.productId = productId;
        this.productName = productName;
        this.stock = stock;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public int getStock() {
        return stock;
    }

    public void setStock(int stock) {
        this.stock = stock;
    }
}