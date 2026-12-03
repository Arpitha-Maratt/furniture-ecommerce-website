
package com.furniture.furniture_backend.mapper;



import com.furniture.furniture_backend.dto.ProductDTO;
import com.furniture.furniture_backend.dto.ProductImageDTO;
import com.furniture.furniture_backend.entity.Product;
import com.furniture.furniture_backend.entity.ProductImage;

import java.util.ArrayList;
import java.util.List;

public class ProductMapper {

    // Convert Product Entity to ProductDTO
    public static ProductDTO toDTO(Product product) {

        ProductDTO dto = new ProductDTO();

        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setOriginalPrice(product.getOriginalPrice());
        dto.setBrand(product.getBrand());
        dto.setCategory(product.getCategory());
        dto.setMaterial(product.getMaterial());
        dto.setColor(product.getColor());
        dto.setStock(product.getStock());
        dto.setWarrantyMonths(product.getWarrantyMonths());
        dto.setWidth(product.getWidth());
        dto.setHeight(product.getHeight());
        dto.setDepth(product.getDepth());
        dto.setActive(product.isActive());

        List<ProductImageDTO> imageDTOs = new ArrayList<>();

        if (product.getImages() != null) {
            for (ProductImage image : product.getImages()) {

                ProductImageDTO imageDTO = new ProductImageDTO();

                imageDTO.setId(image.getId());
                imageDTO.setImageUrl(image.getImageUrl());
                imageDTO.setPrimaryImage(image.isPrimaryImage());
                imageDTO.setDisplayOrder(image.getDisplayOrder());

                imageDTOs.add(imageDTO);
            }
        }

        dto.setImages(imageDTOs);

        return dto;
    }

    // Convert ProductDTO to Product Entity
    public static Product toEntity(ProductDTO dto) {

        Product product = new Product();

        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setOriginalPrice(dto.getOriginalPrice());
        product.setBrand(dto.getBrand());
        product.setCategory(dto.getCategory());
        product.setMaterial(dto.getMaterial());
        product.setColor(dto.getColor());
        product.setStock(dto.getStock());
        product.setWarrantyMonths(dto.getWarrantyMonths());
        product.setWidth(dto.getWidth());
        product.setHeight(dto.getHeight());
        product.setDepth(dto.getDepth());
        product.setActive(dto.isActive());

        List<ProductImage> images = new ArrayList<>();

        if (dto.getImages() != null) {
            for (ProductImageDTO imageDTO : dto.getImages()) {

                ProductImage image = new ProductImage();

                image.setImageUrl(imageDTO.getImageUrl());
                image.setPrimaryImage(imageDTO.isPrimaryImage());
                image.setDisplayOrder(imageDTO.getDisplayOrder());

                image.setProduct(product);

                images.add(image);
            }
        }

        product.setImages(images);

        return product;
    }

    public static void updateEntity(ProductDTO dto, Product product) {

        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setOriginalPrice(dto.getOriginalPrice());
        product.setBrand(dto.getBrand());
        product.setCategory(dto.getCategory());
        product.setMaterial(dto.getMaterial());
        product.setColor(dto.getColor());
        product.setStock(dto.getStock());
        product.setWarrantyMonths(dto.getWarrantyMonths());
        product.setWidth(dto.getWidth());
        product.setHeight(dto.getHeight());
        product.setDepth(dto.getDepth());
        product.setActive(dto.isActive());

        product.getImages().clear();

        if (dto.getImages() != null) {
            for (ProductImageDTO imageDTO : dto.getImages()) {

                ProductImage image = new ProductImage();

                image.setImageUrl(imageDTO.getImageUrl());
                image.setPrimaryImage(imageDTO.isPrimaryImage());
                image.setDisplayOrder(imageDTO.getDisplayOrder());
                image.setProduct(product);

                product.getImages().add(image);
            }
        }
    }
}
