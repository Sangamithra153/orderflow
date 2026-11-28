package com.orderflow.dto;

import java.math.BigDecimal;

public record RestockRecommendationResponse(
        Long productId,
        String name,
        String sku,
        int currentStock,
        String stockStatus, // "OUT_OF_STOCK", "LOW_STOCK", "HEALTHY"
        int reorderTarget,
        int suggestedRestockQuantity,
        BigDecimal unitPrice,
        BigDecimal estimatedRestockCost,
        String imageUrl
) {}
