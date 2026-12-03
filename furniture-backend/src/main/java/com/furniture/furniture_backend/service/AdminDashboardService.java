
package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.*;
import com.furniture.furniture_backend.entity.Order;
import com.furniture.furniture_backend.entity.OrderItem;
import com.furniture.furniture_backend.entity.OrderStatus;
import com.furniture.furniture_backend.entity.PaymentStatus;
import com.furniture.furniture_backend.repository.OrderRepository;
import com.furniture.furniture_backend.repository.PaymentRepository;
import com.furniture.furniture_backend.repository.ProductRepository;
import com.furniture.furniture_backend.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import com.furniture.furniture_backend.dto.*;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    public AdminDashboardService(
            UserRepository userRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            PaymentRepository paymentRepository) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
    }

    public AdminDashboardDTO getDashboardStats() {

        long totalUsers = userRepository.count();
        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();

        long pendingOrders =
                orderRepository.countByStatus(OrderStatus.PENDING);

        long confirmedOrders =
                orderRepository.countByStatus(OrderStatus.CONFIRMED);

        long processingOrders =
                orderRepository.countByStatus(OrderStatus.PROCESSING);

        long shippedOrders =
                orderRepository.countByStatus(OrderStatus.SHIPPED);

        BigDecimal totalRevenue =
                paymentRepository.calculateTotalRevenue(PaymentStatus.SUCCESS);

        long deliveredOrders =
                orderRepository.countByStatus(OrderStatus.DELIVERED);

        long cancelledOrders =
                orderRepository.countByStatus(OrderStatus.CANCELLED);


        List<TopSellingProductDTO> topSellingProducts =
                orderRepository.findTopSellingProducts(
                        OrderStatus.CANCELLED,
                        PageRequest.of(0, 5)
                );

        // Monthly revenue for the last six months
        List<MonthlyRevenueDTO> monthlyRevenue = new ArrayList<>();

        YearMonth currentMonth = YearMonth.now();

        for (int i = 5; i >= 0; i--) {
            YearMonth month = currentMonth.minusMonths(i);

            BigDecimal revenue = paymentRepository.calculateMonthlyRevenue(
                    PaymentStatus.SUCCESS,
                    month.getYear(),
                    month.getMonthValue()
            );

            monthlyRevenue.add(new MonthlyRevenueDTO(
                    month.getYear(),
                    month.getMonthValue(),
                    revenue
            ));
        }

        List<CategorySalesDTO> categorySales =
                orderRepository.findCategorySales(OrderStatus.CANCELLED);

        List<LowStockProductDTO> lowStockProducts =
                productRepository.findLowStockProducts(5);

        List<OrderDTO> recentOrders = orderRepository
                .findAllByOrderByCreatedAtDesc(PageRequest.of(0, 5))
                .stream()
                .map(this::convertToOrderDTO)
                .collect(Collectors.toList());

        AdminDashboardDTO dashboard = new AdminDashboardDTO(
                totalUsers,
                totalProducts,
                totalOrders,
                pendingOrders,
                confirmedOrders,
                processingOrders,
                shippedOrders,
                deliveredOrders,
                cancelledOrders,
                totalRevenue
        );

        dashboard.setRecentOrders(recentOrders);
        dashboard.setMonthlyRevenue(monthlyRevenue);
        dashboard.setTopSellingProducts(topSellingProducts);
        dashboard.setCategorySales(categorySales);
        dashboard.setLowStockProducts(lowStockProducts);

        return dashboard;
    }

    private OrderDTO convertToOrderDTO(Order order) {
        OrderDTO dto = new OrderDTO();

        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setStatus(order.getStatus());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setUpdatedAt(order.getUpdatedAt());

        List<OrderItemDTO> items = order.getItems()
                .stream()
                .map(this::convertToOrderItemDTO)
                .collect(Collectors.toList());

        dto.setItems(items);

        if (order.getAddress() != null) {
            dto.setDeliveryAddress(
                    convertToAddressDTO(order.getAddress())
            );
        }

        return dto;
    }

    private OrderItemDTO convertToOrderItemDTO(OrderItem item) {
        OrderItemDTO dto = new OrderItemDTO();

        dto.setId(item.getId());
        dto.setProductId(item.getProduct().getId());
        dto.setProductName(item.getProduct().getName());
        dto.setQuantity(item.getQuantity());
        dto.setPrice(item.getPrice());
        dto.setSubtotal(
                item.getPrice().multiply(
                        BigDecimal.valueOf(item.getQuantity())
                )
        );

        return dto;
    }

    private AddressDTO convertToAddressDTO(
            com.furniture.furniture_backend.entity.Address address) {

        AddressDTO dto = new AddressDTO();

        dto.setId(address.getId());
        dto.setFullName(address.getFullName());
        dto.setPhoneNumber(address.getPhoneNumber());
        dto.setHouseNumber(address.getHouseNumber());
        dto.setStreet(address.getStreet());
        dto.setLandmark(address.getLandmark());
        dto.setCity(address.getCity());
        dto.setState(address.getState());
        dto.setCountry(address.getCountry());
        dto.setPincode(address.getPincode());
        dto.setAddressType(address.getAddressType());
        dto.setDefaultAddress(address.isDefaultAddress());
        dto.setCreatedAt(address.getCreatedAt());
        dto.setUpdatedAt(address.getUpdatedAt());

        return dto;
    }
}
