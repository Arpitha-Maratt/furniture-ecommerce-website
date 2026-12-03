package com.furniture.furniture_backend.dto;

import java.math.BigDecimal;

public class MonthlyRevenueDTO {

    private int year;
    private int month;
    private BigDecimal revenue;

    public MonthlyRevenueDTO() {
    }

    public MonthlyRevenueDTO(int year, int month, BigDecimal revenue) {
        this.year = year;
        this.month = month;
        this.revenue = revenue;
    }

    public int getYear() {
        return year;
    }

    public void setYear(int year) {
        this.year = year;
    }

    public int getMonth() {
        return month;
    }

    public void setMonth(int month) {
        this.month = month;
    }

    public BigDecimal getRevenue() {
        return revenue;
    }

    public void setRevenue(BigDecimal revenue) {
        this.revenue = revenue;
    }
}