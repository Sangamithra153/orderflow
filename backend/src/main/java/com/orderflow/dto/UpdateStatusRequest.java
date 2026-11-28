package com.orderflow.dto;

import com.orderflow.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(
        @NotNull(message = "Status is required")
        OrderStatus status
) {}
