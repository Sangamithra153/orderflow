package com.orderflow.dto;

import com.orderflow.entity.Order;
import com.orderflow.entity.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderReference,
        BigDecimal totalAmount,
        OrderStatus status,

        // Customer info
        String customerName,
        String phoneNumber,
        String email,

        // Delivery address
        String addressLine1,
        String addressLine2,
        String city,
        String state,
        String pinCode,
        String orderNotes,

        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<OrderItemResponse> items
) {
    public static OrderResponse from(Order order) {
        List<OrderItemResponse> items = order.getOrderItems().stream()
                .map(OrderItemResponse::from)
                .toList();
        return new OrderResponse(
                order.getId(),
                order.getOrderReference(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getCustomerName(),
                order.getPhoneNumber(),
                order.getEmail(),
                order.getAddressLine1(),
                order.getAddressLine2(),
                order.getCity(),
                order.getState(),
                order.getPinCode(),
                order.getOrderNotes(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                items
        );
    }
}
