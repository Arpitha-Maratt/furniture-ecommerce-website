
package com.furniture.furniture_backend.controller;

import com.furniture.furniture_backend.dto.AddressDTO;
import com.furniture.furniture_backend.dto.AddressRequest;
import com.furniture.furniture_backend.service.AddressService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
public class AddressController {

    private final AddressService addressService;

    public AddressController(AddressService addressService) {
        this.addressService = addressService;
    }

    @PostMapping
    public ResponseEntity<AddressDTO> addAddress(
            Authentication authentication,
            @Valid @RequestBody AddressRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(addressService.addAddress(
                        authentication.getName(), request));
    }

    @GetMapping
    public ResponseEntity<List<AddressDTO>> getMyAddresses(
            Authentication authentication) {

        return ResponseEntity.ok(
                addressService.getMyAddresses(authentication.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AddressDTO> getAddressById(
            Authentication authentication,
            @PathVariable Long id) {

        return ResponseEntity.ok(
                addressService.getAddressById(
                        authentication.getName(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AddressDTO> updateAddress(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody AddressRequest request) {

        return ResponseEntity.ok(
                addressService.updateAddress(
                        authentication.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAddress(
            Authentication authentication,
            @PathVariable Long id) {

        addressService.deleteAddress(authentication.getName(), id);

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/default")
    public ResponseEntity<AddressDTO> setDefaultAddress(
            Authentication authentication,
            @PathVariable Long id) {

        return ResponseEntity.ok(
                addressService.setDefaultAddress(
                        authentication.getName(), id));
    }
}
