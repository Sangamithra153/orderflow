package com.orderflow.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record CreateOrderRequest(

        // ─── Customer Info ────────────────────────────────────────────────────
        @NotBlank(message = "Customer name is required")
        @Size(max = 150, message = "Name must be at most 150 characters")
        String customerName,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
        String phoneNumber,

        @Email(message = "Enter a valid email address")
        @Size(max = 150)
        String email,

        // ─── Delivery Address ─────────────────────────────────────────────────
        @NotBlank(message = "Address Line 1 is required")
        @Size(max = 255)
        String addressLine1,

        @Size(max = 255)
        String addressLine2,

        @NotBlank(message = "City is required")
        @Size(max = 100)
        String city,

        @NotBlank(message = "State is required")
        @Size(max = 100)
        String state,

        @NotBlank(message = "PIN code is required")
        @Pattern(regexp = "^[1-9][0-9]{5}$", message = "Enter a valid 6-digit Indian PIN code")
        String pinCode,

        @Size(max = 1000)
        String orderNotes,

        // ─── Items ────────────────────────────────────────────────────────────
        @NotEmpty(message = "Order must contain at least one item")
        @Valid
        List<OrderItemRequest> items

) {
    public record OrderItemRequest(
            @NotNull(message = "Product ID is required")
            Long productId,

            @Min(value = 1, message = "Quantity must be at least 1")
            int quantity
    ) {}
}
