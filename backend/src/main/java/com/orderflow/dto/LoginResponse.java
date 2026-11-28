package com.orderflow.dto;

public record LoginResponse(
        Long id,
        String name,
        String email,
        String role,
        String storeLocation,
        String token
) {}
