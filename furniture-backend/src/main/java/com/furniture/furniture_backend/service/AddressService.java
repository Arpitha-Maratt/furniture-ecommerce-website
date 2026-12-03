package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.AddressDTO;
import com.furniture.furniture_backend.dto.AddressRequest;
import com.furniture.furniture_backend.entity.Address;
import com.furniture.furniture_backend.entity.User;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import com.furniture.furniture_backend.mapper.AddressMapper;
import com.furniture.furniture_backend.repository.AddressRepository;
import com.furniture.furniture_backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(
            AddressRepository addressRepository,
            UserRepository userRepository) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public AddressDTO addAddress(String email, AddressRequest request) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        if (request.isDefaultAddress()) {
            addressRepository.findByUserIdAndDefaultAddressTrue(user.getId())
                    .ifPresent(existing -> {
                        existing.setDefaultAddress(false);
                        addressRepository.save(existing);
                    });
        }

        Address address = new Address();

        address.setFullName(request.getFullName());
        address.setPhoneNumber(request.getPhoneNumber());
        address.setHouseNumber(request.getHouseNumber());
        address.setStreet(request.getStreet());
        address.setLandmark(request.getLandmark());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setCountry(request.getCountry());
        address.setPincode(request.getPincode());

        address.setLatitude(request.getLatitude());
        address.setLongitude(request.getLongitude());
        address.setGoogleMapsLink(request.getGoogleMapsLink());

        address.setAddressType(request.getAddressType());
        address.setDefaultAddress(request.isDefaultAddress());
        address.setUser(user);

        Address savedAddress = addressRepository.save(address);

        return AddressMapper.toDTO(savedAddress);
    }

    public List<AddressDTO> getMyAddresses(String email) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return addressRepository.findByUserId(user.getId())
                .stream()
                .map(AddressMapper::toDTO)
                .toList();
    }

    public AddressDTO getAddressById(String email, Long addressId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Address address = addressRepository
                .findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Address not found"));

        return AddressMapper.toDTO(address);
    }

    @Transactional
    public AddressDTO updateAddress(
            String email, Long addressId, AddressRequest request) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Address address = addressRepository
                .findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Address not found"));

        if (request.isDefaultAddress()) {
            addressRepository.findByUserIdAndDefaultAddressTrue(user.getId())
                    .filter(existing -> !existing.getId().equals(addressId))
                    .ifPresent(existing -> {
                        existing.setDefaultAddress(false);
                        addressRepository.save(existing);
                    });
        }

        address.setFullName(request.getFullName());
        address.setPhoneNumber(request.getPhoneNumber());
        address.setHouseNumber(request.getHouseNumber());
        address.setStreet(request.getStreet());
        address.setLandmark(request.getLandmark());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setCountry(request.getCountry());
        address.setPincode(request.getPincode());

        address.setLatitude(request.getLatitude());
        address.setLongitude(request.getLongitude());
        address.setGoogleMapsLink(request.getGoogleMapsLink());

        address.setAddressType(request.getAddressType());
        address.setDefaultAddress(request.isDefaultAddress());

        Address updatedAddress = addressRepository.save(address);

        return AddressMapper.toDTO(updatedAddress);
    }

    @Transactional
    public void deleteAddress(String email, Long addressId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Address address = addressRepository
                .findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Address not found"));

        addressRepository.delete(address);
    }

    @Transactional
    public AddressDTO setDefaultAddress(String email, Long addressId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Address address = addressRepository
                .findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Address not found"));

        addressRepository.findByUserIdAndDefaultAddressTrue(user.getId())
                .ifPresent(existing -> {
                    existing.setDefaultAddress(false);
                    addressRepository.save(existing);
                });

        address.setDefaultAddress(true);

        Address updatedAddress = addressRepository.save(address);

        return AddressMapper.toDTO(updatedAddress);
    }
}