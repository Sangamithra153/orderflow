package com.orderflow.dto;

public record OrderTrendPointDto(
        String label,
        long placedCount,
        long packedCount,
        long shippedCount,
        long cancelledCount,
        long totalCount
) {}
