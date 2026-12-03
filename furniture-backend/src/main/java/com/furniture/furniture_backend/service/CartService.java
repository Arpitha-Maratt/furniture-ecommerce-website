package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.*;
import com.furniture.furniture_backend.entity.Cart;

import com.furniture.furniture_backend.entity.CartItem;
import com.furniture.furniture_backend.entity.Product;
import com.furniture.furniture_backend.entity.User;
import com.furniture.furniture_backend.exception.ResourceNotFoundException;
import com.furniture.furniture_backend.repository.CartItemRepository;
import com.furniture.furniture_backend.repository.CartRepository;
import com.furniture.furniture_backend.repository.ProductRepository;
import com.furniture.furniture_backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.furniture.furniture_backend.entity.ProductImage;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CartDTO addToCart(String email, AddToCartRequest request) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found"));

        if (!product.isActive()) {
            throw new IllegalArgumentException("Product is not available");
        }

        if (request.getQuantity() > product.getStock()) {
            throw new IllegalArgumentException("Requested quantity exceeds available stock");
        }

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    return cartRepository.save(newCart);
                });

        CartItem cartItem = cartItemRepository
                .findByCartIdAndProductId(cart.getId(), product.getId())
                .orElse(null);

        if (cartItem != null) {

            int newQuantity = cartItem.getQuantity() + request.getQuantity();

            if (newQuantity > product.getStock()) {
                throw new IllegalArgumentException("Requested quantity exceeds available stock");
            }

            cartItem.setQuantity(newQuantity);

        } else {

            cartItem = new CartItem();
            cartItem.setCart(cart);
            cartItem.setProduct(product);
            cartItem.setQuantity(request.getQuantity());
            cartItem.setPrice(
                    java.math.BigDecimal.valueOf(product.getPrice())
            );
        }

        cartItemRepository.save(cartItem);

        return getCart(email);
    }

    @Transactional
    public CartDTO getCart(String email) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    return cartRepository.save(newCart);
                });

        CartDTO cartDTO = new CartDTO();
        cartDTO.setCartId(cart.getId());

        java.util.List<CartItemDTO> itemDTOs = cart.getItems()
                .stream()
                .map(item -> {

                    CartItemDTO itemDTO = new CartItemDTO();

                    itemDTO.setId(item.getId());
                    itemDTO.setProductId(item.getProduct().getId());
                    itemDTO.setProductName(item.getProduct().getName());
                    String productImage = item.getProduct().getImages()
                            .stream()
                            .filter(ProductImage::isPrimaryImage)
                            .map(ProductImage::getImageUrl)
                            .findFirst()
                            .orElseGet(() -> item.getProduct().getImages()
                                    .stream()
                                    .findFirst()
                                    .map(ProductImage::getImageUrl)
                                    .orElse(null));

                    itemDTO.setProductImage(productImage);
                    itemDTO.setQuantity(item.getQuantity());
                    itemDTO.setPrice(item.getPrice());

                    itemDTO.setSubtotal(
                            item.getPrice().multiply(
                                    java.math.BigDecimal.valueOf(item.getQuantity())
                            )
                    );

                    return itemDTO;
                })
                .toList();

        cartDTO.setItems(itemDTOs);

        cartDTO.setTotalItems(
                itemDTOs.stream()
                        .mapToInt(CartItemDTO::getQuantity)
                        .sum()
        );

        cartDTO.setTotalAmount(
                itemDTOs.stream()
                        .map(CartItemDTO::getSubtotal)
                        .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add)
        );

        return cartDTO;
    }

    @Transactional
    public CartDTO updateCartItem(
            String email,
            Long itemId,
            UpdateCartItemRequest request) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart not found"));

        CartItem cartItem = cartItemRepository
                .findByIdAndCartId(itemId, cart.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart item not found"));

        Product product = cartItem.getProduct();

        if (!product.isActive()) {
            throw new IllegalArgumentException("Product is not available");
        }

        if (request.getQuantity() > product.getStock()) {
            throw new IllegalArgumentException(
                    "Requested quantity exceeds available stock");
        }

        cartItem.setQuantity(request.getQuantity());

        cartItemRepository.save(cartItem);

        return getCart(email);
    }

    @Transactional
    public CartDTO removeCartItem(String email, Long itemId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart not found"));

        CartItem cartItem = cartItemRepository
                .findByIdAndCartId(itemId, cart.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart item not found"));

        int deleted = cartItemRepository.deleteCartItem(itemId, cart.getId());

        if (deleted == 0) {
            throw new ResourceNotFoundException("Cart item not found");
        }

        return getCart(email);
    }

    @Transactional
    public CartDTO clearCart(String email) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart not found"));

        cart.getItems().clear();

        cartRepository.save(cart);

        return getCart(email);
    }
}