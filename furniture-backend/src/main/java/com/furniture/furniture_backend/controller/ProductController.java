
package com.furniture.furniture_backend.controller;


import com.furniture.furniture_backend.dto.ProductDTO;
import com.furniture.furniture_backend.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.data.domain.Page;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // Get all products
    @GetMapping
    public ResponseEntity<List<ProductDTO>> getAllProducts() {

        return ResponseEntity.ok(productService.getAllProducts());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/all")
    public ResponseEntity<List<ProductDTO>> getAllProductsForAdmin() {
        return ResponseEntity.ok(productService.getAllProductsForAdmin());
    }

    // Get product by ID
    @GetMapping("/{id}")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable Long id) {

        return ResponseEntity.ok(productService.getProductById(id));
    }

    // Add new product
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<ProductDTO> addProduct(
            @RequestBody ProductDTO productDTO) {

        ProductDTO savedProduct = productService.addProduct(productDTO);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedProduct);
    }

    // Update product
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<ProductDTO> updateProduct(
            @PathVariable Long id,
            @RequestBody ProductDTO productDTO) {

        ProductDTO updatedProduct =
                productService.updateProduct(id, productDTO);

        return ResponseEntity.ok(updatedProduct);
    }

    // Delete product
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {

        productService.deleteProduct(id);

        return ResponseEntity.noContent().build();
    }

    // Search products by name
    @GetMapping("/search")
    public ResponseEntity<List<ProductDTO>> searchProducts(
            @RequestParam String name) {

        return ResponseEntity.ok(productService.searchProducts(name));
    }

    // Filter by brand
    @GetMapping("/filter/brand")
    public ResponseEntity<List<ProductDTO>> filterByBrand(
            @RequestParam String brand) {

        return ResponseEntity.ok(productService.filterByBrand(brand));
    }

    // Filter by category
    @GetMapping("/filter/category")
    public ResponseEntity<List<ProductDTO>> filterByCategory(
            @RequestParam String category) {

        return ResponseEntity.ok(productService.filterByCategory(category));
    }

    // Filter by price
    @GetMapping("/filter/price")
    public ResponseEntity<List<ProductDTO>> filterByPrice(
            @RequestParam double min,
            @RequestParam double max) {

        return ResponseEntity.ok(
                productService.filterByPrice(min, max));
    }

    // Filter by material
    @GetMapping("/filter/material")
    public ResponseEntity<List<ProductDTO>> filterByMaterial(
            @RequestParam String material) {

        return ResponseEntity.ok(
                productService.filterByMaterial(material));
    }

    // Get products with pagination and sorting
    @GetMapping("/page")
    public ResponseEntity<Page<ProductDTO>> getPaginatedProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        return ResponseEntity.ok(
                productService.getPaginatedProducts(page, size, sortBy, direction)
        );
    }

}
