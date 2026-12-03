
package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.entity.ProductImage;
import com.furniture.furniture_backend.repository.ProductImageRepository;
import com.furniture.furniture_backend.service.ImageUploadService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.MediaType;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/images")
public class ImageUploadController {

    private final ImageUploadService imageUploadService;
    private final ProductImageRepository productImageRepository;

    public ImageUploadController(
            ImageUploadService imageUploadService,
            ProductImageRepository productImageRepository) {
        this.imageUploadService = imageUploadService;
        this.productImageRepository = productImageRepository;
    }

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> uploadImage(
            @RequestParam("file") MultipartFile file) throws IOException {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please select an image"));
        }

        String imageUrl = imageUploadService.uploadImage(file);

        return ResponseEntity.ok(
                Map.of("imageUrl", imageUrl)
        );
    }

    @GetMapping("/library")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getImageLibrary() {

        List<Map<String, Object>> images =
                productImageRepository.findDistinctByImageUrlIsNotNull()
                        .stream()
                        .map(image -> Map.<String, Object>of(
                                "id", image.getId(),
                                "imageUrl", image.getImageUrl()
                        ))
                        .toList();

        return ResponseEntity.ok(images);
    }
}
