package com.furniture.furniture_backend.dto;

import java.math.BigDecimal;

public class CategorySalesDTO {

    private String category;
    private Long totalQuantitySold;
    private BigDecimal totalRevenue;

    public CategorySalesDTO() {
    }

    public CategorySalesDTO(
            String category,
            Long totalQuantitySold,
            BigDecimal totalRevenue) {
        this.category = category;
        this.totalQuantitySold = totalQuantitySold;
        this.totalRevenue = totalRevenue;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Long getTotalQuantitySold() {
        return totalQuantitySold;
    }

    public void setTotalQuantitySold(Long totalQuantitySold) {
        this.totalQuantitySold = totalQuantitySold;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }
}