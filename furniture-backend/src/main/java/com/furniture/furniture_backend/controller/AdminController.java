package com.furniture.furniture_backend.controller;


import com.furniture.furniture_backend.dto.*;
import com.furniture.furniture_backend.service.OrderService;
import com.furniture.furniture_backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.List;
import com.furniture.furniture_backend.service.ProductService;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.furniture.furniture_backend.service.AdminDashboardService;
import com.furniture.furniture_backend.dto.LowStockProductDTO;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserService userService;
    private final OrderService orderService;
    private final ProductService productService;
    private final AdminDashboardService adminDashboardService;
    private List<MonthlyRevenueDTO> monthlyRevenue;


    public AdminController(
            UserService userService,
            OrderService orderService, ProductService productService, AdminDashboardService adminDashboardService) {

        this.userService = userService;
        this.orderService = orderService;
        this.productService = productService;
        this.adminDashboardService = adminDashboardService;
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserDTO>> getAllUsers() {

        List<UserDTO> users = userService.getAllUsers();

        return ResponseEntity.ok(users);
    }
    @GetMapping("/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<OrderDTO>> getAllOrders() {

        List<OrderDTO> orders = orderService.getAllOrders();

        return ResponseEntity.ok(orders);
    }

    @PutMapping("/orders/{orderId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderDTO> updateOrderStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request) {

        OrderDTO order = orderService.updateOrderStatus(orderId, request);

        return ResponseEntity.ok(order);
    }

    @PostMapping("/products")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductDTO> addProduct(
            @RequestBody ProductDTO productDTO) {

        ProductDTO product = productService.addProduct(productDTO);

        return ResponseEntity.status(201).body(product);
    }

    @PutMapping("/products/{productId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductDTO> updateProduct(
            @PathVariable Long productId,
            @RequestBody ProductDTO productDTO) {

        ProductDTO product = productService.updateProduct(
                productId, productDTO);

        return ResponseEntity.ok(product);
    }

    @DeleteMapping("/products/{productId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteProduct(
            @PathVariable Long productId) {

        productService.deleteProduct(productId);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/products")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ProductDTO>> getAllProducts() {

        List<ProductDTO> products =
                productService.getAllProductsForAdmin();

        return ResponseEntity.ok(products);
    }

    @GetMapping("/users/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDTO> getUserById(
            @PathVariable Long userId) {

        UserDTO user = userService.getUserById(userId);

        return ResponseEntity.ok(user);
    }

    @PutMapping("/users/{userId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDTO> updateUserStatus(
            @PathVariable Long userId,
            @RequestParam boolean active) {

        UserDTO user = userService.updateUserStatus(userId, active);

        return ResponseEntity.ok(user);
    }

    @PutMapping("/users/{userId}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDTO> updateUserRole(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserRoleRequest request,
            Authentication authentication) {

        UserDTO currentAdmin =
                userService.getUserProfile(authentication.getName());

        if (currentAdmin.getId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot change your own role");
        }

        UserDTO user = userService.updateUserRole(userId, request);

        return ResponseEntity.ok(user);
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminDashboardDTO> getDashboardStats() {

        AdminDashboardDTO dashboard =
                adminDashboardService.getDashboardStats();

        return ResponseEntity.ok(dashboard);
    }

    public List<MonthlyRevenueDTO> getMonthlyRevenue() {
        return monthlyRevenue;
    }

    public void setMonthlyRevenue(List<MonthlyRevenueDTO> monthlyRevenue) {
        this.monthlyRevenue = monthlyRevenue;
    }

    @GetMapping("/products/low-stock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<LowStockProductDTO>> getLowStockProducts() {
        return ResponseEntity.ok(productService.getLowStockProducts());
    }

}