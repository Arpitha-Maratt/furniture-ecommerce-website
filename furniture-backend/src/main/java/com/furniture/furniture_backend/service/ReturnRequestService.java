package com.furniture.furniture_backend.service;

import com.furniture.furniture_backend.dto.AdminReturnDecisionDTO;
import com.furniture.furniture_backend.dto.CreateReturnRequestDTO;
import com.furniture.furniture_backend.dto.ReturnRequestDTO;
import com.furniture.furniture_backend.entity.*;
import com.furniture.furniture_backend.repository.OrderRepository;
import com.furniture.furniture_backend.repository.ReturnRequestRepository;
import com.furniture.furniture_backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.furniture.furniture_backend.dto.StockAdjustmentRequest;

import java.util.List;

@Service
public class ReturnRequestService {

    private final ReturnRequestRepository returnRequestRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final InventoryService inventoryService;

    public ReturnRequestService(
            ReturnRequestRepository returnRequestRepository,
            OrderRepository orderRepository,
            UserRepository userRepository, InventoryService inventoryService
    ) {
        this.returnRequestRepository = returnRequestRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.inventoryService = inventoryService;
    }

    @Transactional
    public ReturnRequestDTO createReturnRequest(
            CreateReturnRequestDTO request,
            String email
    ) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Order order = orderRepository.findByIdAndUserId(
                request.getOrderId(), user.getId()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Order not found"));

        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Returns are allowed only for delivered orders"
            );
        }

        OrderItem orderItem = order.getItems().stream()
                .filter(item -> item.getId().equals(request.getOrderItemId()))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Order item does not belong to this order"
                ));

        long alreadyRequested =
                returnRequestRepository.getTotalReturnedQuantity(
                        orderItem.getId(),
                        ReturnStatus.REJECTED
                );

        int availableReturnQuantity =
                orderItem.getQuantity() - (int) alreadyRequested;

        if (request.getReturnQuantity() > availableReturnQuantity) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Return quantity exceeds available quantity: "
                            + availableReturnQuantity
            );
        }

        ReturnRequest returnRequest = new ReturnRequest();
        returnRequest.setOrder(order);
        returnRequest.setUser(user);
        returnRequest.setOrderItem(orderItem);
        returnRequest.setReturnQuantity(request.getReturnQuantity());
        returnRequest.setReason(request.getReason());

        ReturnRequest savedRequest =
                returnRequestRepository.save(returnRequest);

        return mapToDTO(savedRequest);
    }

    @Transactional(readOnly = true)
    public List<ReturnRequestDTO> getMyReturnRequests(String email) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        return returnRequestRepository
                .findByUserIdOrderByRequestedAtDesc(user.getId())
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReturnRequestDTO> getAllReturnRequests() {

        return returnRequestRepository
                .findAllByOrderByRequestedAtDesc()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional
    public ReturnRequestDTO updateReturnStatus(
            Long returnId,
            AdminReturnDecisionDTO request
    ) {

        ReturnRequest returnRequest = returnRequestRepository.findById(returnId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Return request not found"));

        ReturnStatus currentStatus = returnRequest.getStatus();
        ReturnStatus newStatus = request.getStatus();

        boolean validTransition =
                (currentStatus == ReturnStatus.REQUESTED &&
                        (newStatus == ReturnStatus.APPROVED ||
                                newStatus == ReturnStatus.REJECTED))
                        ||
                        (currentStatus == ReturnStatus.APPROVED &&
                                newStatus == ReturnStatus.REFUND_PROCESSING)
                        ||
                        (currentStatus == ReturnStatus.REFUND_PROCESSING &&
                                newStatus == ReturnStatus.REFUNDED);

        if (!validTransition) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid return status transition"
            );
        }

        if (newStatus == ReturnStatus.APPROVED) {

            if (returnRequest.getOrderItem() == null ||
                    returnRequest.getReturnQuantity() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Return request does not contain product details"
                );
            }

            StockAdjustmentRequest stockRequest = new StockAdjustmentRequest();

            stockRequest.setQuantity(returnRequest.getReturnQuantity());

            stockRequest.setReason(
                    "Customer return approved - Return request ID: "
                            + returnRequest.getId()
            );

            inventoryService.addStock(
                    returnRequest.getOrderItem().getProduct().getId(),
                    stockRequest
            );
        }

        returnRequest.setStatus(newStatus);
        returnRequest.setAdminComment(request.getAdminComment());

        ReturnRequest savedRequest =
                returnRequestRepository.save(returnRequest);

        return mapToDTO(savedRequest);
    }

    private ReturnRequestDTO mapToDTO(ReturnRequest request) {

        OrderItem item = request.getOrderItem();

        return new ReturnRequestDTO(
                request.getId(),
                request.getOrder().getId(),
                item != null ? item.getId() : null,
                item != null ? item.getProduct().getId() : null,
                item != null ? item.getProductName() : null,
                request.getReturnQuantity(),
                request.getReason(),
                request.getStatus(),
                request.getAdminComment(),
                request.getRequestedAt(),
                request.getUpdatedAt()
        );
    }
}