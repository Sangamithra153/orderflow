package com.orderflow.dto;

import java.math.BigDecimal;
import java.util.List;

public record InventoryInsightsResponse(
        long totalProducts,
        long healthyProducts,
        long lowStockProducts,
        long outOfStockProducts,
        long totalAvailableStock,
        int configuredReorderTarget,
        int configuredLowStockThreshold,
        BigDecimal totalInventoryValue,
        List<RestockRecommendationResponse> recommendations
) {}
