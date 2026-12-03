package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.CouponRequest;
import com.furniture.furniture_backend.entity.Coupon;
import com.furniture.furniture_backend.repository.CouponRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.furniture.furniture_backend.entity.User;
import com.furniture.furniture_backend.entity.Order;
import com.furniture.furniture_backend.entity.CouponUsage;
import com.furniture.furniture_backend.repository.CouponUsageRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class CouponService {

    private final CouponRepository couponRepository;
    private final CouponUsageRepository couponUsageRepository;

    public CouponService(CouponRepository couponRepository, CouponUsageRepository couponUsageRepository) {
        this.couponRepository = couponRepository;
        this.couponUsageRepository = couponUsageRepository;
    }

    @Transactional
    public Coupon createCoupon(CouponRequest request) {

        String code = request.getCode().trim().toUpperCase();

        if (couponRepository.existsByCodeIgnoreCase(code)) {
            throw new IllegalArgumentException("Coupon code already exists");
        }

        validateCouponRequest(request);

        Coupon coupon = new Coupon();
        coupon.setCode(code);
        coupon.setDiscountType(request.getDiscountType().toUpperCase());
        coupon.setDiscountValue(request.getDiscountValue());
        coupon.setMinimumOrderAmount(request.getMinimumOrderAmount());
        coupon.setMaximumDiscount(request.getMaximumDiscount());
        coupon.setUsageLimit(request.getUsageLimit());
        coupon.setPerUserLimit(request.getPerUserLimit());
        coupon.setStartDate(request.getStartDate());
        coupon.setExpiryDate(request.getExpiryDate());
        coupon.setActive(request.getActive() == null || request.getActive());

        return couponRepository.save(coupon);
    }

    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }

    public Coupon getCouponById(Long id) {
        return couponRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Coupon not found"));
    }

    @Transactional
    public Coupon updateCoupon(Long id, CouponRequest request) {

        Coupon coupon = getCouponById(id);

        String code = request.getCode().trim().toUpperCase();

        couponRepository.findByCodeIgnoreCase(code)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new IllegalArgumentException("Coupon code already exists");
                });

        validateCouponRequest(request);

        coupon.setCode(code);
        coupon.setDiscountType(request.getDiscountType().toUpperCase());
        coupon.setDiscountValue(request.getDiscountValue());
        coupon.setMinimumOrderAmount(request.getMinimumOrderAmount());
        coupon.setMaximumDiscount(request.getMaximumDiscount());
        coupon.setUsageLimit(request.getUsageLimit());
        coupon.setPerUserLimit(request.getPerUserLimit());
        coupon.setStartDate(request.getStartDate());
        coupon.setExpiryDate(request.getExpiryDate());

        if (request.getActive() != null) {
            coupon.setActive(request.getActive());
        }

        return couponRepository.save(coupon);
    }

    public void deleteCoupon(Long id) {
        Coupon coupon = getCouponById(id);
        couponRepository.delete(coupon);
    }

    private void validateCouponRequest(CouponRequest request) {

        if (request.getExpiryDate().isBefore(request.getStartDate())) {
            throw new IllegalArgumentException(
                    "Expiry date must be after start date");
        }

        if (request.getUsageLimit() != null && request.getUsageLimit() < 1) {
            throw new IllegalArgumentException(
                    "Usage limit must be at least 1");
        }

        if (request.getPerUserLimit() != null && request.getPerUserLimit() < 1) {
            throw new IllegalArgumentException(
                    "Per-user limit must be at least 1");
        }

        if ("PERCENTAGE".equalsIgnoreCase(request.getDiscountType())
                && request.getDiscountValue().compareTo(
                new java.math.BigDecimal("100")) > 0) {
            throw new IllegalArgumentException(
                    "Percentage discount cannot exceed 100");
        }
    }
    @Transactional
    public Coupon getValidCoupon(
            String code,
            BigDecimal subtotal,
            User user) {

        Coupon coupon = couponRepository.findByCodeForUpdate(code.trim())
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid coupon code"));

        LocalDateTime now = LocalDateTime.now();

        if (!coupon.isActive()) {
            throw new IllegalArgumentException("Coupon is inactive");
        }

        if (now.isBefore(coupon.getStartDate())
                || now.isAfter(coupon.getExpiryDate())) {
            throw new IllegalArgumentException(
                    "Coupon is not currently valid");
        }

        if (coupon.getUsageLimit() != null
                && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new IllegalArgumentException(
                    "Coupon usage limit reached");
        }

        if (coupon.getMinimumOrderAmount() != null
                && subtotal.compareTo(coupon.getMinimumOrderAmount()) < 0) {
            throw new IllegalArgumentException(
                    "Minimum order amount not reached");
        }

        if (coupon.getPerUserLimit() != null
                && couponUsageRepository.countByCouponIdAndUserId(
                coupon.getId(), user.getId()) >= coupon.getPerUserLimit()) {
            throw new IllegalArgumentException(
                    "You have already used this coupon the maximum number of times");
        }

        return coupon;
    }

    public BigDecimal calculateDiscount(
            Coupon coupon,
            BigDecimal subtotal) {

        BigDecimal discount;

        if ("PERCENTAGE".equalsIgnoreCase(coupon.getDiscountType())) {

            discount = subtotal.multiply(coupon.getDiscountValue())
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);

        } else if ("FIXED".equalsIgnoreCase(coupon.getDiscountType())) {

            discount = coupon.getDiscountValue();

        } else {
            throw new IllegalArgumentException("Invalid coupon discount type");
        }

        if (coupon.getMaximumDiscount() != null
                && discount.compareTo(coupon.getMaximumDiscount()) > 0) {
            discount = coupon.getMaximumDiscount();
        }

        if (discount.compareTo(subtotal) > 0) {
            discount = subtotal;
        }

        return discount.setScale(2, RoundingMode.HALF_UP);
    }

    @Transactional
    public void recordCouponUsage(
            Coupon coupon,
            User user,
            Order order) {

        coupon.setUsedCount(coupon.getUsedCount() + 1);
        couponRepository.save(coupon);

        CouponUsage usage = new CouponUsage();
        usage.setCoupon(coupon);
        usage.setUser(user);
        usage.setOrder(order);

        couponUsageRepository.save(usage);
    }

}