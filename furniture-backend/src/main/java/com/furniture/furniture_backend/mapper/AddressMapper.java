package com.furniture.furniture_backend.mapper;

import com.furniture.furniture_backend.dto.AddressDTO;
import com.furniture.furniture_backend.entity.Address;

public class AddressMapper {

    public static AddressDTO toDTO(Address address) {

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

        dto.setLatitude(address.getLatitude());
        dto.setLongitude(address.getLongitude());
        dto.setGoogleMapsLink(address.getGoogleMapsLink());

        dto.setAddressType(address.getAddressType());
        dto.setDefaultAddress(address.isDefaultAddress());
        dto.setCreatedAt(address.getCreatedAt());
        dto.setUpdatedAt(address.getUpdatedAt());

        return dto;
    }
}