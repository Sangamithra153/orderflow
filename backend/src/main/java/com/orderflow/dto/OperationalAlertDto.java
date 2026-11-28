package com.orderflow.dto;

public record OperationalAlertDto(
        String id,
        String type,
        String message,
        long count,
        String severity, // "error", "warning", "info", "success"
        String targetRoute
) {}
