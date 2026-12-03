
package com.furniture.furniture_backend.repository;

import com.furniture.furniture_backend.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductImageRepository
        extends JpaRepository<ProductImage, Long> {

    List<ProductImage> findDistinctByImageUrlIsNotNull();
}
