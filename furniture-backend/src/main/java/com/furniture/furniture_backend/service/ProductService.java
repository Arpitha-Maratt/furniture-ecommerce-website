
package com.furniture.furniture_backend.service;


import com.furniture.furniture_backend.dto.ProductDTO;
import com.furniture.furniture_backend.entity.Product;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import com.furniture.furniture_backend.mapper.ProductMapper;
import com.furniture.furniture_backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import com.furniture.furniture_backend.dto.LowStockProductDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;

import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // Get all products
    public List<ProductDTO> getAllProducts() {

        return productRepository.findByActiveTrue()
                .stream()
                .map(ProductMapper::toDTO)
                .collect(Collectors.toList());
    }

    // Get active products with pagination and sorting
    public Page<ProductDTO> getPaginatedProducts(
            int page, int size, String sortBy, String direction) {

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        System.out.println("SORT BY: " + sortBy);
        System.out.println("DIRECTION: " + direction);

        Pageable pageable = PageRequest.of(page, size, sort);

        return productRepository.findByActiveTrue(pageable)
                .map(ProductMapper::toDTO);
    }

    // Get product by ID
    public ProductDTO getProductById(Long id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found with id: " + id));

        return ProductMapper.toDTO(product);
    }

    // Add new product
    public ProductDTO addProduct(ProductDTO productDTO) {

        Product product = ProductMapper.toEntity(productDTO);

        Product savedProduct = productRepository.save(product);

        return ProductMapper.toDTO(savedProduct);
    }

    // Update product
    public ProductDTO updateProduct(Long id, ProductDTO productDTO) {

        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found with id: " + id));

        ProductMapper.updateEntity(productDTO, existingProduct);

        Product updatedProduct = productRepository.save(existingProduct);

        return ProductMapper.toDTO(updatedProduct);
    }

    // Delete product
    public void deleteProduct(Long id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found with id: " + id));

        productRepository.delete(product);
    }

    // Search products by name
    public List<ProductDTO> searchProducts(String name) {

        return productRepository.findByNameContainingIgnoreCase(name)
                .stream()
                .map(ProductMapper::toDTO)
                .collect(Collectors.toList());
    }

    // Filter by brand
    public List<ProductDTO> filterByBrand(String brand) {

        return productRepository.findByBrandIgnoreCase(brand)
                .stream()
                .map(ProductMapper::toDTO)
                .collect(Collectors.toList());
    }

    // Filter by category
    public List<ProductDTO> filterByCategory(String category) {

        return productRepository.findByCategoryIgnoreCase(category)
                .stream()
                .map(ProductMapper::toDTO)
                .collect(Collectors.toList());
    }

    // Filter by price
    public List<ProductDTO> filterByPrice(double min, double max) {

        return productRepository.findByPriceBetween(min, max)
                .stream()
                .map(ProductMapper::toDTO)
                .collect(Collectors.toList());
    }

    // Filter by material
    public List<ProductDTO> filterByMaterial(String material) {

        return productRepository.findByMaterialIgnoreCase(material)
                .stream()
                .map(ProductMapper::toDTO)
                .collect(Collectors.toList());
    }

    public List<ProductDTO> getAllProductsForAdmin() {

        return productRepository.findAll()
                .stream()
                .map(ProductMapper::toDTO)
                .collect(Collectors.toList());
    }

    // Get low-stock products for admin notifications
    public List<LowStockProductDTO> getLowStockProducts() {
        return productRepository.findLowStockProducts(5);
    }
}
