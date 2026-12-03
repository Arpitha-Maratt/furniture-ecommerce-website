package com.furniture.furniture_backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class PlaceOrderRequest {

    @NotNull(message = "Delivery address ID is required")
    private Long addressId;

    private String couponCode;

    @Min(value = 0, message = "Reward points cannot be negative")
    private Integer rewardPointsToRedeem = 0;

    public Long getAddressId() {
        return addressId;
    }

    public void setAddressId(Long addressId) {
        this.addressId = addressId;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public void setCouponCode(String couponCode) {
        this.couponCode = couponCode;
    }

    public Integer getRewardPointsToRedeem() {
        return rewardPointsToRedeem;
    }

    public void setRewardPointsToRedeem(Integer rewardPointsToRedeem) {
        this.rewardPointsToRedeem = rewardPointsToRedeem;
    }
}