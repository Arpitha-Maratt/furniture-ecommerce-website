
package com.furniture.furniture_backend.repository;


import com.furniture.furniture_backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.furniture.furniture_backend.dto.LowStockProductDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // Search products by name
    List<Product> findByNameContainingIgnoreCase(String name);

    // Filter products by brand
    List<Product> findByBrandIgnoreCase(String brand);

    // Filter products by category
    List<Product> findByCategoryIgnoreCase(String category);

    // Filter products by price range
    List<Product> findByPriceBetween(double minPrice, double maxPrice);

    // Filter products by material
    List<Product> findByMaterialIgnoreCase(String material);

    // Get available products
    List<Product> findByActiveTrue();

    @Query("SELECT new com.furniture.furniture_backend.dto.LowStockProductDTO(" +
            "p.id, p.name, p.stock) " +
            "FROM Product p " +
            "WHERE p.stock <= :threshold AND p.active = true " +
            "ORDER BY p.stock ASC")
    List<LowStockProductDTO> findLowStockProducts(
            @Param("threshold") int threshold
    );

    Page<Product> findByActiveTrue(Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :productId")
    java.util.Optional<Product> findByIdForUpdate(
            @Param("productId") Long productId
    );
}
